# Awesome TIA Portal

[Español](./README.md) · English

Reusable pieces for Siemens TIA Portal V20: UDTs, function blocks, organization
blocks, HMI faceplates and project templates that share one data interface. Only
loose pieces, not full projects.

**Short version:** 26 folders. 5 UDTs have a hand-written XML that imports into a
default V20 project and compiles with 0 errors and 0 warnings. 2 blocks have source,
XML and PLCSIM evidence. 19 folders are design documents with no code at all. Read
the limits before you use anything.

## What is here

| Folder | Content |
|---|---|
| [`tipos-de-datos/`](./tipos-de-datos/) | 5 UDTs: motor, analog input, valve, drive, alarm |
| [`bloques-de-funcion/`](./bloques-de-funcion/) | 11 FB/FC: motor, valve, analog, scaling, counters, PID |
| [`bloques-de-organizacion/`](./bloques-de-organizacion/) | 3 OB skeletons: OB1, OB100, OB82/85/86 |
| [`hmi/`](./hmi/) | 5 faceplates linked to the UDTs |
| [`plantillas-de-proyecto/`](./plantillas-de-proyecto/) | 2 project structures |
| [`snippets/`](./snippets/) | Small SCL patterns |
| [`ia-tia-portal/`](./ia-tia-portal/) | Guides and tool notes (AI + Openness). Not importable blocks |

Each folder holds a `README.md` with the problem, the interface, an example and
the limits. The README files are in Spanish.

## Status

Two blocks have real evidence:

| Block | Source | Build V20 | PLCSIM run |
|---|---|---|---|
| [`FB_AlarmLatch`](./bloques-de-funcion/fb-alarm-latch/) | SCL + XML | 0 errors, 0 warnings | 65/65 steps, 9 cases |
| [`FC_Escalado`](./bloques-de-funcion/fc-escalado/) | SCL + XML | 0 errors, 0 warnings | 33/33 steps, 9 cases |

The 5 UDTs were imported into a new empty V20 project (`en-US` culture) and the PLC
compiled with 0 errors and 0 warnings. Their logic was not run in PLCSIM.

**Still open:** a clean re-import of the XML of the two tested blocks has not been
repeated. V18 and V19 are not tested. Do not use any block in production without
your own validation.

The full detail per folder is in
[`MATRIZ-TRAZABILIDAD.md`](./MATRIZ-TRAZABILIDAD.md) (Spanish).

## How to use a piece

1. Read the `README.md` of the folder. Check the dependencies first, for example
   `FB_Motor` needs `UDT_Motor`.
2. Import the `.xml`: right-click *Program blocks* or *PLC data types* in TIA
   Portal, then *Import*. This works for the 5 UDTs in a default V20 project.
3. Test in PLCSIM or on a test CPU. This step is still pending for the UDTs.

## Contribute

A contribution is a folder with a `README.md` and, when exported, the `.xml`.
Run `python3 scripts/generate_catalog.py` and commit `CATALOG.md` with it.

- Steps: [`CONTRIBUTING.md`](./CONTRIBUTING.md) (Spanish, written for PLC
  programmers who never used GitHub).
- Names and format: [`STYLE.md`](./STYLE.md) (Spanish).
- Security questions: [`SECURITY.md`](./SECURITY.md) (Spanish). Report data leaks
  in private, not in a public issue.

## Licence

[MIT](./LICENSE). Third-party tools listed in `ia-tia-portal/` keep their own
licences. This is a community project, not affiliated with Siemens.
