from pathlib import Path
import sys
repo=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path.cwd()
master=repo/'js/aeternalis-maestro.js'
s=master.read_text(encoding='utf8')
old="'biblioteca/loader-foroactivo.js','ae-biblioteca-loader-v120','1.2.0'"
new="'biblioteca/loader-foroactivo.js','ae-biblioteca-loader-v130','1.3.0'"
if old not in s:raise RuntimeError('No se reconoce el cargador maestro v1.2')
s=s.replace('ae-biblioteca-css-v120','ae-biblioteca-css-v130').replace(old,new)
master.write_text(s,encoding='utf8')
alt=repo/'foroactivo/JS_CARGADOR_BIBLIOTECA_ALTERNATIVO.js'
s=alt.read_text(encoding='utf8')
assert '1.2.0' in s
s=s.replace('1.2.0','1.3.0').replace('v120','v130')
alt.write_text(s,encoding='utf8')
readme=repo/'biblioteca/README.md'
readme.write_text(readme.read_text(encoding='utf8')+'\n## Biblioteca v1.3 · Atlas de artes y crónicas completas\n\nLa interfaz muestra el índice y el cuaderno a la izquierda y la lectura a la derecha. Los sellos, retratos, animales, motivos navales y sellos médicos proceden exclusivamente de las bibliotecas de imágenes existentes en `assets/`, con configuración en `biblioteca/data/arte-v13.json`. El Códice incorpora las descripciones completas de los ocho tomos regionales del Bestiario, más los cuatro registros generales. Los expedientes Nórin, Sin’Hair y Amarant y las ciudades de Veridia se desarrollan como crónicas autónomas. Las referencias técnicas de procedencia permanecen en el JSON interno, pero no se muestran en las páginas. La clave del cuaderno personal se mantiene inalterada.\n',encoding='utf8')
docs=repo/'docs/INSTALAR_BIBLIOTECA_FOROACTIVO.md'
docs.write_text(docs.read_text(encoding='utf8')+'\n## Aspecto v1.3\n\nNo requiere modificar la plantilla de Foroactivo: el maestro remoto carga automáticamente el nuevo CSS y JavaScript con revisión `1.3.0`. Se han conservado las notas personales, el botón Inicio y la navegación móvil. El contenido se ofrece como capítulos completos, sin aparatos editoriales visibles.\n',encoding='utf8')
print('Biblioteca v1.3: revisiones del maestro y de la instalación actualizadas')
