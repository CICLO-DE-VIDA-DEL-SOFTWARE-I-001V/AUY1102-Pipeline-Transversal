# AUY1102 — Pipeline DevSecOps, GitFlow y Despliegue Continuo (Examen Final Transversal)

Repositorio colaborativo de **Ciclo de Vida del Software I (AUY1102)** — Evaluación Final Transversal.

- **Integrantes:**
  - **Isidro Benítez** (`isidro-benitez` · `isi.benitez@duocuc.cl`)
  - **Rafael Heneche** (`raheneche` · `ra.heneche@duocuc.cl`)
- **Repositorio Base:** `CICLO-DE-VIDA-DEL-SOFTWARE-I-001V/AUY1102-Pipeline-EV3` (fork de `Fundacion-Instituto-Profesional-Duoc-UC/AUY1102-Pipeline`)
- **Registro Docker Hub:** `isidrobenitez/auy1102-pipeline-transversal`

---

## Documentación Técnica del Repositorio (Presentación desde Git)

- [Estrategia de Branching (GitFlow) y Semantic Versioning](./docs/BRANCHING_STRATEGY.md)
- [Arquitectura CI/CD, Calidad, Seguridad y Pirámide de Pruebas](./docs/PIPELINE_Y_PRUEBAS.md)
- [Guía Paso a Paso para Reproducir Pipelines y Defensa Oral](./docs/GUIA_DEMO_EN_VIVO.md)
- [Workflow CI/CD y Despliegue Simulado](./.github/workflows/ci-cd.yml)
- [Dockerfile Multi-Stage](./Dockerfile)

---

## Ejecución Local y Pirámide de Pruebas

```bash
npm ci --ignore-scripts
npm run build             # Compila TypeScript en dist/
npm start                 # Inicia servidor HTTP (/health y /api/validate) en puerto 3000
npm run test:unit         # Pruebas unitarias (Value Objects, quality helpers, app/server)
npm run test:integration  # Pruebas integradas sobre el servidor HTTP real
npm run test:regression   # Pruebas de regresión sobre defectos resueltos
npm run test:stress       # Prueba de estrés (100 peticiones concurrentes)
npm run test:acceptance   # Pruebas de aceptación (criterios BDD antes de producción)
npm run test:coverage     # Suite completa + reporte de cobertura lcov para SonarCloud
```

---

## Endpoints del Servicio

- `GET /health` → retorna `{ "status": "ok", "service": "auy1102-pipeline-transversal", "version": "<semver>", "environment": "<env>" }`.
- `GET /api/validate?name=<valor>` → valida longitud (`2..40` caracteres) mediante `CandidateName` (`StringValueObject`) y sanitiza contra XSS con `escapeHtml`.
