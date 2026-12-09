module.exports = {  
  options: {  
    doNotFollow: { path: "node_modules" },  
    tsConfig: { fileName: "tsconfig.arch.json" },  
    tsPreCompilationDeps: true,  
  },  
  
  forbidden: [  
    {  
      name: "imports-locales-deben-resolverse",  
      comment: "Un alias Deno o import relativo sin resolver invalida el control de arquitectura.",  
      severity: "error",  
      from: {},  
      to: { path: "^(\\.|@core/|@modules/|functions/)", couldNotResolve: true },  
    },  
  
    // ============================================================  
    // ARQUITECTURA SUPABASE: _shared + fat functions  
    // ============================================================  
  
    {  
      name: "funcion-edge-no-puede-depender-de-otra-edge-function",  
      comment:  
        "Una Edge Function no debe depender de otra Edge Function. " +  
        "La comunicación entre capacidades debe hacerse mediante contratos, " +  
        "infraestructura compartida o mecanismos externos.",  
      severity: "error",  
      from: {  
        path: "^functions/(?!_shared/)([^/]+)/",  
      },  
      to: {  
        path: "^functions/(?!_shared/)([^/]+)/",  
        pathNot: "^functions/(?!_shared/)$1/",  
      },  
    },  
  
    {  
      name: "shared-no-depende-de-edge-functions",  
      comment:  
        "_shared es código reutilizable; no puede conocer ninguna función concreta.",  
      severity: "error",  
      from: {  
        path: "^functions/_shared/",  
      },  
      to: {  
        path: "^functions/(?!_shared/)",  
      },  
    },  
  
    // ============================================================  
    // ARQUITECTURA INTERNA DE CADA FAT FUNCTION  
    // Feature folders con capas: index → handler → service → client  
    //  
    // Convención asumida dentro de functions/<fn>/:  
    //   index.ts            → solo wiring (Hono + rutas)  
    //   <feature>/handler.ts   → capa HTTP  
    //   <feature>/service.ts   → caso de uso / lógica de negocio  
    //   <feature>/*.client.ts  → adapters de infraestructura (SOAP, SMTP, DB)  
    //   <feature>/schema.ts    → validación (hoja del grafo)  
    // ============================================================  
  
    // ------------------------------------------------------------  
    // F1. index.ts solo importa handlers de features y _shared  
    // ------------------------------------------------------------  
    {  
      name: "index-solo-importa-handlers",  
      comment:  
        "index.ts es solo wiring: registra rutas y delega. " +  
        "No debe importar service, client ni schema directamente.",  
      severity: "error",  
      from: {  
        path: "^functions/(?!_shared/)[^/]+/index\\.ts$",  
      },  
      to: {  
        path: "^functions/(?!_shared/)[^/]+/[^/]+/(?!handler\\.ts$).+\\.ts$",  
      },  
    },  
  
    // ------------------------------------------------------------  
    // F2. Un feature no puede importar de otro feature  
    // ------------------------------------------------------------  
    {  
      name: "feature-no-depende-de-otro-feature",  
      comment:  
        "Los endpoints/features de una misma función son independientes. " +  
        "Lo compartido entre features va a _shared/ o a <fn>/_lib/.",  
      severity: "error",  
      from: {  
        path: "^functions/(?!_shared/)[^/]+/([^/]+)/",  
      },  
      to: {  
        path: "^functions/(?!_shared/)[^/]+/([^/]+)/",  
        pathNot: "^functions/(?!_shared/)[^/]+/$1/",  
      },  
    },  
  
    // ------------------------------------------------------------  
    // F3. handler no importa clients (salta una capa)  
    // ------------------------------------------------------------  
    {  
      name: "handler-no-importa-clients",  
      comment:  
        "El handler es capa HTTP: valida con schema y delega en service. " +  
        "Los adapters de infraestructura (*.client.ts, mailer, etc.) " +  
        "solo se consumen desde service.",  
      severity: "error",  
      from: {  
        path: "^functions/(?!_shared/)[^/]+/[^/]+/handler\\.ts$",  
      },  
      to: {  
        path: "\\.(client|gateway|repository|mailer)\\.ts$",  
      },  
    },  
  
    // ------------------------------------------------------------  
    // F4. service no importa handler (dependencia invertida)  
    // ------------------------------------------------------------  
    {  
      name: "service-no-importa-handler",  
      comment:  
        "La lógica de negocio no puede conocer la capa HTTP.",  
      severity: "error",  
      from: {  
        path: "^functions/(?!_shared/)[^/]+/[^/]+/service\\.ts$",  
      },  
      to: {  
        path: "handler\\.ts$",  
      },  
    },  
  
    // ------------------------------------------------------------  
    // F5. clients no importan handler ni service  
    // ------------------------------------------------------------  
    {  
      name: "client-no-importa-capas-superiores",  
      comment:  
        "Un adapter de infraestructura es una hoja: no conoce " +  
        "ni la capa HTTP ni los casos de uso.",  
      severity: "error",  
      from: {  
        path: "\\.(client|gateway|repository|mailer)\\.ts$",  
      },  
      to: {  
        path: "(handler|service)\\.ts$",  
      },  
    },  
  
    // ------------------------------------------------------------  
    // F6. schema es una hoja pura  
    // ------------------------------------------------------------  
    {  
      name: "schema-es-hoja-pura",  
      comment:  
        "schema.ts solo define validación/tipos. No puede importar " +  
        "handler, service ni clients del feature.",  
      severity: "error",  
      from: {  
        path: "^functions/(?!_shared/)[^/]+/[^/]+/schema\\.ts$",  
      },  
      to: {  
        path: "^functions/(?!_shared/)",  
      },  
    },  
  
    // ------------------------------------------------------------  
    // F7. handler no contiene lógica: solo puede importar  
    //     service, schema y _shared dentro de su feature  
    // ------------------------------------------------------------  
    {  
      name: "handler-solo-importa-service-y-schema-del-feature",  
      comment:  
        "El handler solo orquesta: schema (validación) + service (caso de uso). " +  
        "Cualquier otro módulo interno del feature indica lógica filtrada al handler.",  
      severity: "warn",  
      from: {  
        path: "^functions/(?!_shared/)([^/]+)/([^/]+)/handler\\.ts$",  
      },  
      to: {  
        path: "^functions/$1/$2/",  
        pathNot: "^functions/$1/$2/(service|schema)\\.ts$",  
      },  
    },  
  
    // ============================================================  
    // CORE / MODULES (tus reglas existentes, sin cambios)  
    // ============================================================  
  
    {  
      name: "core no depende de módulos de negocio",  
      comment: "Core es infraestructura transversal. No puede conocer módulos de negocio.",  
      severity: "error",  
      from: { path: "^functions/_shared/core/" },  
      to: { path: "^functions/_shared/modules/" },  
    },  
  
    {  
      name: "core-no-depende-de-edge-functions",  
      severity: "error",  
      from: { path: "^functions/_shared/core/" },  
      to: { path: "^functions/(?!_shared/)" },  
    },  
  
    {  
      name: "dominio-no-depende-de-infraestructura",  
      comment: "El dominio debe permanecer independiente de Supabase, SMTP, HTTP, etc.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/[^/]+/domain/" },  
      to: { path: "^functions/_shared/modules/[^/]+/infrastructure/" },  
    },  
  
    {  
      name: "dominio-no-depende-de-aplicación",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/[^/]+/domain/" },  
      to: { path: "^functions/_shared/modules/[^/]+/application/" },  
    },  
  
    {  
      name: "dominio-no-depende-de-core",  
      comment: "El dominio no debe conocer implementaciones técnicas compartidas.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/[^/]+/domain/" },  
      to: { path: "^functions/_shared/core/" },  
    },  
  
    {  
      name: "aplicacion-no-depende-de-infraestructura",  
      comment: "Application debe depender de puertos/interfaces, no de repositorios concretos.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/[^/]+/application/" },  
      to: { path: "^functions/_shared/modules/[^/]+/infrastructure/" },  
    },  
  
    {  
      name: "aplicacion-no-depende-de-core-tecnico",  
      comment: "Los casos de uso no deben conocer SMTP, Supabase, CORS ni otras implementaciones técnicas.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/[^/]+/application/" },  
      to: { path: "^functions/_shared/core/(mailer|supabase|cors)\\.ts$" },  
    },  
  
    {  
      name: "core-tecnico-no-consumido-internamente",  
      comment: "El acceso a core debe realizarse mediante su API pública.",  
      severity: "warn",  
      from: { pathNot: "^functions/_shared/core/" },  
      to: { path: "^functions/_shared/core/(?!index\\.ts$).+" },  
    },  
  
    {  
      name: "modulo-no-puede-acceder-a-infraestructura-de-otro-modulo",  
      comment: "La infraestructura pertenece exclusivamente a su módulo.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/([^/]+)/" },  
      to: {  
        path: "^functions/_shared/modules/[^/]+/infrastructure/",  
        pathNot: "^functions/_shared/modules/$1/infrastructure/",  
      },  
    },  
  
    {  
      name: "modulo-no-puede-acceder-al-domain-de-otro-modulo",  
      comment: "Los detalles internos del dominio de un módulo no son una API pública.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/([^/]+)/" },  
      to: {  
        path: "^functions/_shared/modules/[^/]+/domain/",  
        pathNot: "^functions/_shared/modules/$1/domain/",  
      },  
    },  
  
    {  
      name: "modulo-no-puede-acceder-al-application-de-otro-modulo",  
      comment: "Los casos de uso de un módulo no deben ser utilizados directamente por otro módulo.",  
      severity: "error",  
      from: { path: "^functions/_shared/modules/([^/]+)/" },  
      to: {  
        path: "^functions/_shared/modules/[^/]+/application/",  
        pathNot: "^functions/_shared/modules/$1/application/",  
      },  
    },  
  
    {  
      name: "barrel-public-api-de-modulos",  
      comment:  
        "Fuera de su propio módulo, domain/application/infrastructure " +  
        "no deben consumirse mediante imports profundos.",  
      severity: "error",  
      from: { path: "^functions/(?!_shared/modules/[^/]+/)(.+)" },  
      to: { path: "^functions/_shared/modules/[^/]+/(domain|application|infrastructure)/" },  
    },  
  ],  
};