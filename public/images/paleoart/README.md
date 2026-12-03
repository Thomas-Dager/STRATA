# Paleoarte Local — STRATA

Esta carpeta aloja las reconstrucciones científicas locales en vida de cada espécimen del museo.

## Convención de nombres
Cada archivo debe coincidir exactamente con el `slug` de la especie en `prisma/data/dinosaurs.json`:

- `herrerasaurus.webp`
- `coelophysis.webp`
- `plateosaurus.webp`
- `eoraptor.webp`
- `allosaurus.webp`
- `stegosaurus.webp`
- `diplodocus.webp`
- `brachiosaurus.webp`
- `archaeopteryx.webp`
- `ceratosaurus.webp`
- `kentrosaurus.webp`
- `compsognathus.webp`
- `tyrannosaurus-rex.webp`
- `velociraptor.webp`
- `spinosaurus.webp`
- `triceratops.webp`
- `ankylosaurus.webp`
- `sinosauropteryx.webp`
- `borealopelta.webp`
- `patagotitan.webp`
- `therizinosaurus.webp`
- `parasaurolophus.webp`
- `microraptor.webp`
- `jakapil.webp`

## Guía visual recomendada
- **Formato:** `.webp` (16:10, mínimo `1280x800 px`).
- **Estética:** Ilustración científica naturalista con iluminación dramática de museo oscuro (`#0B0D10` / `#13171E`), evitando fondos blancos duros o poses caricaturescas.
- **Rigor anatómico moderno:**
  - *Velociraptor*, *Microraptor*, *Sinosauropteryx*, *Archaeopteryx*: plumaje completo y alas emplumadas.
  - *Spinosaurus*: patas cortas, hocico cocodriliano y cola alta en forma de aleta propulsora.
  - *Tyrannosaurus rex*: labios escamosos cubriendo los dientes en reposo y postura horizontal equilibrada.

> Mientras un archivo `.webp` no exista en esta carpeta, **STRATA** renderiza automáticamente una **lámina científica SVG de museo** por clado sobre cuadrícula estratigráfica.
