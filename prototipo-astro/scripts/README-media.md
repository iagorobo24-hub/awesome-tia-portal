# Media y diagramas: mantenimiento

Los diagramas se regeneran en el prebuild de Astro desde las fuentes SCL/XML originales. No editar SVG ni interfaces.json a mano.

Desde prototipo-astro:

- python scripts/generate_interface_diagrams.py --check
- python -B scripts/test_interface_diagrams.py
- python -B scripts/test_documentary_media.py

Los MP4 de FC_Escalado y FB_AlarmLatch son explicaciones documentales sin audio del registro historico del 21/10/2026, NO capturas nuevas. La transcripcion y los hashes estan en src/assets/documentary-media.json. La pagina /demostraciones/ incluye controles nativos, VTT y alternativa textual.

Para una nueva edicion documental en Windows, usar scripts/make_documentaries.py con Pillow, ffmpeg y ffprobe ya instalados, Python 3.11+, y --out apuntando a una carpeta NUEVA de `_interno` del repositorio. Genera material de revision, no modifica public ni dist. No instalar dependencias en CI para producir los videos. Revisar visualmente todas las tarjetas, contrastar las fuentes y publicar solo video.mp4, poster.webp y captions.es.vtt junto con los metadatos de transcripcion y SHA-256 revisados. Ejecutar las pruebas de integridad. El script valida los casos y hashes historicos; si cambian, exige nueva revision editorial.

Las grabaciones nativas del importador UDT y de PLCSIM requieren autorizacion especifica, una fixture de laboratorio aislada y nueva evidencia. El GIF antiguo permanece provisional. Los videos documentales no sustituyen esa autorizacion ni certifican una instalacion real.
