# Arquitectura CI/CD, Aseguramiento de Calidad y Pirámide de Pruebas

## 1. Arquitectura del Pipeline (`.github/workflows/ci-cd.yml`)

```mermaid
flowchart TD
    T["Triggers: push(develop, main, v*) | pull_request(main)"] --> B["1. docker-build-and-test\n(Build test + unit tests en contenedor + Build prod)"]
    B --> S["2. docker-scout\n(CVEs críticos)"]
    B --> A["3. acceptance-tests\n(Integration, Regression, Stress, Acceptance + Smoke contenedor)"]
    B --> Q["4. Gates en PR a main:\nSonarCloud | Snyk | GHAS Dependency Review"]
    S --> P["5. docker-publish\n(Publica en Docker Hub isidrobenitez/auy1102-pipeline-transversal)"]
    A --> P
    Q --> P
    P -->|En push a main o tag v*| D["6. deploy-production-sim\n(Environment: production -> Required Reviewers -> run & /health)"]
```

---

## 2. Pirámide de Pruebas Implementada (`package.json`)

| Tipo de Prueba | Script npm | Ubicación | Propósito técnico |
|---|---|---|---|
| **Pruebas Unitarias** | `npm run test:unit` | `test/value-object/`, `test/quality/`, `test/unit/` | Validan unidades aisladas (Value Objects, sanitización XSS, consultas parametrizadas, validación CSRF, `CandidateName`, `resolveRoute`, `startServer`) ejecutándose **dentro del contenedor Docker**. |
| **Pruebas Integradas** | `npm run test:integration` | `test/integration/` | Levantan el servidor HTTP real (`createAppServer`) en puerto efímero y verifican la interacción conjunta entre router HTTP, Value Objects y sanitización HTML sobre peticiones `GET`/`POST`. |
| **Pruebas de Regresión** | `npm run test:regression` | `test/regression/` | Protegen defectos ya corregidos (`StringValueObject.isEmpty('')`, igualdad/diferencia de Value Objects y mitigaciones XSS/SQLi/CSRF) frente a futuros cambios. |
| **Pruebas de Estrés** | `npm run test:stress` | `test/stress/` | Evalúan el comportamiento bajo carga concurrente enviando **100 peticiones simultáneas** a `/health` y verificando 100% respuestas HTTP `200` dentro de umbral (`< 5000 ms`). |
| **Pruebas de Aceptación** | `npm run test:acceptance` + smoke test contenedor | `test/acceptance/` + job `acceptance-tests` | Validan criterios BDD (*Given-When-Then*) y prueban el contenedor Docker compilado en vivo (`GET /health`, `GET /api/validate`) antes del despliegue a producción. |

---

## 3. Seguridad, Calidad y Políticas de Gobernanza

- **Gestión ética de secretos:** Credenciales (`DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `SONAR_TOKEN`, `SNYK_TOKEN`) resguardadas exclusivamente en **GitHub Organization Secrets** e inyectadas por `env:` sin exponerse en logs ni código fuente.
- **Análisis estático, SCA y contenedores:**
  - **SonarCloud:** Quality Gate obligatorio (`-Dsonar.qualitygate.wait=true`), cobertura `>= 80%` en código nuevo, `0` issues abiertos y Security Rating `A`.
  - **Snyk:** `snyk test --severity-threshold=high` (SCA) y `snyk code test --severity-threshold=high` (SAST).
  - **GitHub Advanced Security (GHAS):** Dependency Review en PRs, alertas de Dependabot, CodeQL Default Setup y Secret Scanning con Push Protection.
  - **Docker Scout:** Escaneo de CVEs sobre la imagen final endurecida (`node:22-alpine` sin `npm`/`corepack` en runtime y con usuario no-root `USER node`).
- **Políticas de revisión y aprobación en GitHub:**
  - *Branch Protection Rule* en `main`: exige Pull Request, `1` aprobación obligatoria y checks en verde.
  - *GitHub Environment `production`*: exige **Required Reviewers** (`isidro-benitez` y `raheneche`) antes de ejecutar el despliegue simulado.
