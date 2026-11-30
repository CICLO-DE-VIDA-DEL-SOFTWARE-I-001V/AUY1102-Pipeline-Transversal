# Guía Técnica de Reproducción y Verificación del Pipeline CI/CD

Este documento describe el procedimiento paso a paso para auditar la estrategia GitFlow, políticas de seguridad en GitHub y ejecución reproducible de los pipelines de integración y despliegue continuo del proyecto.

---

## 1. Verificación de Gobernanza, GitFlow y Seguridad en GitHub

1. **Ramas y Versiones (`Code → Branches` / `Tags`):** Verificar la estructura GitFlow (`main`, `develop`, `feature/*`, `release/v1.1.0`, `hotfix/v1.1.1`) y las etiquetas anotadas SemVer (`v1.0.0`, `v1.1.0`, `v1.1.1`).
2. **Protección de Rama Productiva (`Settings → Branches`):** Validar la regla sobre `main` con *Require a pull request before merging (1 approval)*, *Dismiss stale pull request approvals* y *Require status checks to pass before merging*.
3. **Control de Despliegue (`Settings → Environments → production`):** Verificar la configuración de *Required reviewers* (`isidro-benitez` y `raheneche`) para autorizar promociones hacia producción simulada.
4. **Seguridad Avanzada (`Settings → Code security` / `Security`):** Confirmar la activación de Dependency graph, Dependabot alerts, Dependabot security updates, CodeQL Default setup, Secret Protection y Push protection.

---

## 2. Reproducción del Pipeline de Integración Continua (`push` a `develop`)

Para validar el flujo de integración continua desde línea de comandos:

```bash
git checkout develop
git pull origin develop
git commit --allow-empty -m "ci(verify): trigger develop CI validation"
git push origin develop
```

En **Actions → CI/CD Pipeline - Quality & Security Gates** se ejecutan automáticamente:
- `Build Docker & Unit Tests in Container` (compilación multi-stage y pruebas unitarias dentro del contenedor).
- `Docker Scout Image Vulnerability Scan` (análisis de CVEs críticos sobre la imagen construida).
- `Integration, Stress, Regression & Acceptance Tests` (suites automatizadas y smoke test HTTP al contenedor en vivo).
- `Publish Image to Docker Hub` (etiquetado `:develop` y `:latest`).

Los análisis exclusivos de revisión hacia producción (`SonarCloud`, `Snyk`, `GHAS Dependency Review`) permanecen omitidos hasta la apertura de un Pull Request hacia `main`.

---

## 3. Reproducción del Flujo Completo (`Pull Request` a `main` y Despliegue Simulado)

1. Crear una rama de trabajo desde `develop` (o `hotfix/*` desde `main`):
   ```bash
   git checkout -b feature/verify-pipeline
   git commit --allow-empty -m "ci(verify): validate full DevSecOps gates toward main"
   git push -u origin feature/verify-pipeline
   ```
2. Abrir un **Pull Request** con base `main`:
   - En **Actions** se activan todas las compuertas DevSecOps: `Build Docker & Unit Tests in Container`, `SonarCloud Static Analysis & Quality Gate`, `Snyk Security & SAST Analysis`, `GHAS Dependency Review`, `Docker Scout Image Vulnerability Scan` y `Integration, Stress, Regression & Acceptance Tests`.
   - El merge queda bloqueado por regla de repositorio hasta obtener **1 aprobación** de revisor y todos los checks exitosos.
3. Tras aprobar y fusionar hacia `main`:
   - El job `Deploy to Simulated Production Environment` queda pausado en **`Waiting for review`** sobre el entorno **`production`**.
   - Una vez aprobado el despliegue, GitHub Actions descarga la imagen verificada desde Docker Hub, inicia el contenedor en puerto `8080` (`NODE_ENV=production`) y comprueba `GET /health` (`status: ok`).

---

## 4. Validación Local de la Pirámide de Pruebas y Contenedor

```bash
npm ci --ignore-scripts
npm run build
npm run test:unit
npm run test:integration
npm run test:regression
npm run test:stress
npm run test:acceptance
docker build --target test -t auy1102-test .
docker run --rm auy1102-test npm run test:unit
```
