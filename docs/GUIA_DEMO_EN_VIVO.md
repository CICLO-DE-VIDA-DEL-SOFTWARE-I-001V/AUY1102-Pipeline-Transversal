# Guía Paso a Paso para Reproducir Pipelines y Defensa Oral (65%)

> **Regla de la evaluación:** La presentación se realiza **directamente desde el repositorio GitHub** (sin PowerPoint ni Word), mostrando el código, commits, ramas, políticas de seguridad y ejecuciones reales de los pipelines.

---

## 1. Paso a Paso para Reproducir y Demostrar los Pipelines en Vivo

### Demo A — Mostrar Estrategia GitFlow, SemVer y Políticas (5 min)
1. Abrir la pestaña **Code → Branches** y **Tags** en GitHub: mostrar `main`, `develop`, `feature/*`, `release/v1.1.0`, `hotfix/v1.1.1` y tags `v1.0.0`, `v1.1.0`, `v1.1.1`.
2. Abrir **Settings → Branches** (`main` rule): explicar *Require a pull request before merging (1 approval)* y *Require status checks*.
3. Abrir **Settings → Environments → production**: explicar *Required reviewers* (`isidro-benitez` y `raheneche`) para aprobar despliegues simulados.
4. Abrir **Settings → Code security** y pestaña **Security**: mostrar Dependency graph, Dependabot alerts, CodeQL y Secret Scanning / Push Protection.

### Demo B — Reproducir Pipeline en `push` a `develop` (Integración Continua)
Desde terminal local (o editando un archivo menor en una nueva rama hacia `develop`):
```bash
git checkout develop
git pull origin develop
git commit --allow-empty -m "ci(demo): trigger develop pipeline for live demonstration"
git push origin develop
```
Luego abrir **Actions → CI/CD Pipeline - Quality & Security Gates**:
- Mostrar que en `push` a `develop` se ejecutan: `Build Docker & Unit Tests in Container` → `Docker Scout` + `Integration, Stress, Regression & Acceptance Tests` → `Publish Image to Docker Hub` (`:develop`), mientras que los gates exclusivos de PR a `main` (`SonarCloud`, `Snyk`, `GHAS Dependency Review`) quedan omitidos según la condición del workflow.

### Demo C — Reproducir Pipeline Completo en PR hacia `main` + Despliegue Simulado (`production`)
1. Crear una rama desde `develop` (o `hotfix/*` desde `main`):
   ```bash
   git checkout -b feature/demo-live
   git commit --allow-empty -m "feat(demo): live pipeline validation toward main"
   git push -u origin feature/demo-live
   ```
2. Abrir un **Pull Request** hacia `main` en GitHub:
   - Mostrar en **Actions** que se activan **todos los gates** en paralelo: `Build Docker & Unit Tests in Container`, `SonarCloud`, `Snyk`, `GHAS Dependency Review`, `Docker Scout` y `Integration, Stress, Regression & Acceptance Tests`.
   - Mostrar que el botón de **Merge** queda bloqueado hasta contar con **1 aprobación de compañero** y todos los checks en verde.
3. Al hacer merge a `main` (o mostrar la ejecución del `release/v1.1.0` / `hotfix/v1.1.1` ya completada):
   - Mostrar en **Actions** cómo `deploy-production-sim` queda en estado **Waiting for review** hasta que uno de los integrantes aprueba el Environment **`production`**, tras lo cual descarga la imagen de Docker Hub, levanta el contenedor simulado y valida `GET /health` (`status: ok`).

### Demo D — Demostrar Pruebas Locales y Contenedor Docker (Opcional en terminal)
```bash
npm run test:unit
npm run test:integration
npm run test:regression
npm run test:stress
npm run test:acceptance
docker build --target test -t auy1102-test .
docker run --rm auy1102-test npm run test:unit
```

---

## 2. Mapa Rápido de Respuestas a los 13 Indicadores de la Rúbrica

| Indicador | Qué responder y dónde mostrarlo en GitHub |
|---|---|
| **IE 1.1.1 / 1.1.2** | Etapas del SDLC (planificación, desarrollo, pruebas, seguridad, empaquetado, despliegue) automatizadas para acelerar entregas en desarrollo ágil sin intervención manual. Mostrar `.github/workflows/ci-cd.yml`. |
| **IE 1.2.1 (x2)** | CI integra y valida cada cambio temprano; CD empaqueta artefactos inmutables (imagen Docker en Docker Hub) y despliega de forma controlada. Ética: secretos en GitHub Secrets, nunca en código (`env:`). |
| **IE 1.3.1 / 1.3.2** | Automatizamos compilación, 5 niveles de pruebas, SAST/SCA, escaneo de imagen y publicación Docker Hub, reduciendo errores humanos y tiempo de revisión en equipo. |
| **IE 4.3.1 / IL 4.3.2** | Mostrar el grafo completo de `Actions` en PR a `main` y `push` a `main` con `deploy-production-sim` y el reporte en Step Summary + `hub.docker.com`. |
| **IE 2.3.1** | Acciones Git: `fork`, `clone`, `checkout -b`, `commit` (Conventional Commits detallados), `push`, `pull`, `PR + review`, `merge`, `tag -a`. |
| **IE 2.3.2** | **Semantic Versioning (`MAJOR.MINOR.PATCH`)**: `v1.0.0` base → `v1.1.0` (`MINOR`, nueva feature HTTP + 5 pruebas + CD) → `v1.1.1` (`PATCH`, hotfix en producción). |
| **IE 2.3.3** | Estrategia **GitFlow**: `main` (producción), `develop` (integración), `feature/*` (funcionalidades), `release/*` (preparación de versión), `hotfix/*` (parche urgente). Mostrar `docs/BRANCHING_STRATEGY.md` e historial de PRs. |
| **IE 3.1.1** | Mostrar carpetas en `test/`: **Unitarias** (aisladas en contenedor), **Integradas** (HTTP + ValueObject + escapeHtml), **Regresión** (evitan retorno de bugs corregidos), **Estrés** (100 requests concurrentes), **Aceptación** (criterios BDD + smoke test en contenedor previo a producción). |
| **IE 3.1.2** | Seguridad en capas: **SonarCloud** (SAST/Quality Gate), **Snyk** (SCA + Snyk Code), **GHAS** (CodeQL, Dependabot, Secret Scanning, Dependency Review), **Docker Scout** (CVEs en imagen). |
| **IE 3.2.1** | Shift-left testing & quality gates: detener el pipeline automáticamente (`needs:` + `if:` + `exit-code: true`) ante fallos críticos evita desplegar software inseguro y habilita mejora continua. |
