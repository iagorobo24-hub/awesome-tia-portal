using System;
using System.Collections.Generic;
using System.IO;
using Siemens.Engineering;
using Siemens.Engineering.Compiler;
using Siemens.Engineering.HW;
using Siemens.Engineering.HW.Features;
using Siemens.Engineering.SW;
using Siemens.Engineering.SW.Types;

internal static class ImportUdt
{
    private const string Usage =
        "Uso:\n" +
        "  ImportUdt.exe -Xml <archivo.xml> -Project <proyecto.ap20> [-Plc <nombre>]\n" +
        "  ImportUdt.exe -Xml <archivo.xml> -New <carpeta> [-Name <proyecto>] [-Cpu <referencia>]\n" +
        "\n" +
        "  -Xml      Ruta del .xml del tipo de datos PLC (SimaticML).\n" +
        "  -Project  Proyecto TIA Portal existente. Debe estar cerrado en la interfaz.\n" +
        "  -New      Crea un proyecto nuevo en esa carpeta y importa alli.\n" +
        "  -Name     Nombre del proyecto nuevo (por defecto: el de la carpeta).\n" +
        "  -Cpu      Referencia del PLC para -New (por defecto: 6ES7 513-1AM03-0AB0/V3.1).\n" +
        "  -Plc      Nombre del PLC donde importar (por defecto: el primero que encuentre).\n" +
        "  -Attach   Se conecta a un TIA Portal ya abierto y usa su proyecto abierto.\n" +
        "\n" +
        "Codigo de salida: 0 todo bien; 1 importacion o compilacion con errores; 2 error de uso o de entorno.\n";

    private static string Get(string[] args, string key)
    {
        for (var i = 0; i < args.Length - 1; i++)
        {
            if (string.Equals(args[i], key, StringComparison.OrdinalIgnoreCase))
            {
                return args[i + 1];
            }
        }
        return null;
    }

    private static bool Has(string[] args, string key)
    {
        foreach (var a in args)
        {
            if (string.Equals(a, key, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }
        return false;
    }

    private static int Main(string[] args)
    {
        if (args.Length == 0 || Has(args, "-help") || Has(args, "--help") || Has(args, "/?"))
        {
            Console.WriteLine(Usage);
            return args.Length == 0 ? 2 : 0;
        }

        var xmlPath = Get(args, "-Xml");
        var projectPath = Get(args, "-Project");
        var newFolder = Get(args, "-New");
        var projectName = Get(args, "-Name");
        var cpu = Get(args, "-Cpu");
        var plcName = Get(args, "-Plc");
        var attach = Has(args, "-Attach");

        if (string.IsNullOrEmpty(xmlPath))
        {
            Console.Error.WriteLine("Falta -Xml.");
            Console.Error.WriteLine(Usage);
            return 2;
        }

        var xml = new FileInfo(xmlPath);
        if (!xml.Exists)
        {
            Console.Error.WriteLine("No existe el archivo: " + xml.FullName);
            return 2;
        }

        if (string.IsNullOrEmpty(projectPath) && string.IsNullOrEmpty(newFolder) && !attach)
        {
            Console.Error.WriteLine("Indica -Project (proyecto existente) o -New (proyecto nuevo).");
            Console.Error.WriteLine(Usage);
            return 2;
        }

        TiaPortal tia = null;
        Project project = null;
        var exit = 0;

        try
        {
            if (attach)
            {
                Console.WriteLine("Conectando con el TIA Portal abierto...");
                var processes = TiaPortal.GetProcesses();
                if (processes.Count == 0)
                {
                    Console.Error.WriteLine("No hay ningun TIA Portal abierto al que conectarse.");
                    return 2;
                }
                tia = processes[0].Attach();
                foreach (var open in tia.Projects)
                {
                    project = open;
                    break;
                }
                if (project == null)
                {
                    Console.Error.WriteLine("El TIA Portal abierto no tiene ningun proyecto abierto.");
                    return 2;
                }
                Console.WriteLine("Proyecto abierto: " + project.Name);
            }
            else
            {
                Console.WriteLine("Abriendo TIA Portal (sin interfaz)...");
                tia = new TiaPortal(TiaPortalMode.WithoutUserInterface);
            }

            if (!attach && !string.IsNullOrEmpty(newFolder))
            {
                var dir = new DirectoryInfo(newFolder);
                if (!dir.Exists)
                {
                    dir.Create();
                }
                var name = string.IsNullOrEmpty(projectName) ? dir.Name : projectName;
                Console.WriteLine("Creando proyecto: " + Path.Combine(dir.FullName, name + ".ap20"));
                project = tia.Projects.Create(dir, name);

                var order = string.IsNullOrEmpty(cpu) ? "OrderNumber:6ES7 513-1AM03-0AB0/V3.1" : cpu;
                if (!order.StartsWith("OrderNumber:"))
                {
                    order = "OrderNumber:" + order;
                }
                var device = project.Devices.CreateWithItem(order, "PLC_1", "PLC_1");
                Console.WriteLine("CPU creada: " + device.Name + " (" + order + ")");
            }
            else if (!attach)
            {
                var info = new FileInfo(projectPath);
                if (!info.Exists)
                {
                    Console.Error.WriteLine("No existe el proyecto: " + info.FullName);
                    return 2;
                }
                Console.WriteLine("Abriendo proyecto: " + info.FullName);
                project = tia.Projects.Open(info);
            }

            var plc = FindPlc(project, plcName);
            if (plc == null)
            {
                Console.Error.WriteLine(string.IsNullOrEmpty(plcName)
                    ? "No encuentro ningun PLC en el proyecto."
                    : "No encuentro el PLC '" + plcName + "'.");
                return 2;
            }
            Console.WriteLine("PLC: " + plc.Name);

            Console.WriteLine("Importando tipo: " + xml.Name);
            IList<PlcType> imported = plc.TypeGroup.Types.Import(xml, ImportOptions.Override);
            foreach (var type in imported)
            {
                Console.WriteLine("  importado: " + type.Name);
            }
            if (imported.Count == 0)
            {
                Console.Error.WriteLine("La importacion no devolvio ningun tipo.");
                exit = 1;
            }

            Console.WriteLine("Compilando el software del PLC...");
            var result = plc.GetService<ICompilable>().Compile();
            Console.WriteLine("ESTADO: " + result.State + " errores=" + result.ErrorCount + " avisos=" + result.WarningCount);
            foreach (var message in result.Messages)
            {
                if (message.State != CompilerResultState.Success)
                {
                    Console.WriteLine("  [" + message.State + "] " + message.Path + " :: " + message.Description);
                }
            }

            if (result.State != CompilerResultState.Success || result.ErrorCount > 0)
            {
                exit = 1;
            }

            if (project != null)
            {
                project.Save();
                Console.WriteLine(attach ? "Proyecto guardado (sesion adjunta)." : "Proyecto guardado.");
            }
        }
        catch (EngineeringException ex)
        {
            Console.Error.WriteLine("Error de Openness: " + ex.Message);
            for (var inner = ex.InnerException; inner != null; inner = inner.InnerException)
            {
                Console.Error.WriteLine("  " + inner.Message);
            }
            exit = 2;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine("Error: " + ex.Message);
            exit = 2;
        }
        finally
        {
            try
            {
                if (project != null && !attach)
                {
                    project.Close();
                }
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine("Aviso al cerrar el proyecto: " + ex.Message);
            }

            // En modo adjunto no se cierra ni se libera nada del TIA del usuario.
            if (tia != null && !attach)
            {
                tia.Dispose();
            }
        }

        Console.WriteLine("RESULTADO: " + (exit == 0 ? "OK" : "CON ERRORES"));
        return exit;
    }

    private static PlcSoftware FindPlc(Project project, string wanted)
    {
        foreach (var device in project.Devices)
        {
            foreach (var item in device.DeviceItems)
            {
                var plc = AsPlc(item);
                if (plc == null)
                {
                    continue;
                }
                if (string.IsNullOrEmpty(wanted) || string.Equals(plc.Name, wanted, StringComparison.OrdinalIgnoreCase))
                {
                    return plc;
                }
            }
        }
        return null;
    }

    private static PlcSoftware AsPlc(DeviceItem item)
    {
        var container = item.GetService<SoftwareContainer>();
        if (container != null && container.Software is PlcSoftware)
        {
            return (PlcSoftware)container.Software;
        }
        foreach (var child in item.DeviceItems)
        {
            var plc = AsPlc(child);
            if (plc != null)
            {
                return plc;
            }
        }
        return null;
    }
}
