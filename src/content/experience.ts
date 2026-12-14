/**
 * Experiencia profesional (fuente: CV público).
 * Cada fila se muestra en la home como un bloque expandible.
 */
export type Experience = {
  company: string;
  /** Cliente o proyecto dentro de la empresa (opcional). */
  project?: string;
  role: string;
  period: string;
  summary: string;
  responsibilities: string[];
  stack: string[];
};

export const experience: Experience[] = [
  {
    company: "RHT",
    project: "Santander Tecnología",
    role: "Desarrollador full-stack",
    period: "Dic 2024 — Actualidad",
    summary: "Desarrollo funciones para una plataforma de gestión documental, desde la interfaz hasta los servicios que la sostienen.",
    responsibilities: [
      "Desarrollo y mantenimiento de servicios REST para la plataforma documental.",
      "Implementación de nuevas funcionalidades de punta a punta, del frontend a los servicios.",
    ],
    stack: ["React", "Spring Boot", "Express.js", "Python"],
  },
  {
    company: "Aditi Latam",
    role: "Desarrollador full-stack",
    period: "Dic 2023 — Nov 2024",
    summary: "Migración de una plataforma de gestión de grillas de programación para una empresa de entretenimiento.",
    responsibilities: [
      "Migración de módulos de la plataforma de programación a una arquitectura en la nube.",
      "Desarrollo frontend y backend sobre servicios administrados de AWS.",
    ],
    stack: ["Angular", "Spring Boot", "AWS RDS", "S3", "CloudFront", "ECS", "ECR"],
  },
  {
    company: "Sancor Salud",
    role: "Desarrollador full-stack",
    period: "Nov 2023 — May 2024",
    summary: "Plataforma de liquidaciones y preliquidaciones de comisiones para asesores comerciales.",
    responsibilities: [
      "Desarrollo de nuevas funcionalidades y mantenimiento evolutivo.",
      "Trabajo sobre reglas de cálculo de comisiones y su presentación operativa.",
    ],
    stack: ["Angular", "Angular Material", "Java EE", "JBoss", "Oracle DB"],
  },
  {
    company: "Resolvit International",
    project: "Warner Media · The Lifted Initiative",
    role: "Desarrollador full-stack",
    period: "Mar 2022 — Nov 2023",
    summary: "Migración de una plataforma de atención al cliente, módulo de contratos y un explorador de bloques.",
    responsibilities: [
      "Migración de una plataforma de atención al cliente para una empresa de telecomunicaciones.",
      "Mantenimiento frontend y backend de un módulo de creación y gestión de contratos (tipos de contenido, amortización, señales).",
      "Desarrollo de un explorador de bloques para una blockchain.",
    ],
    stack: ["Spring Boot", "Java 11", "Oracle DB", "Redis", "Docker", "OpenShift", "Angular", "React", "Chakra UI"],
  },
  {
    company: "Streann Media",
    role: "Desarrollador full-stack",
    period: "Oct 2021 — Ene 2023",
    summary: "Plataforma de streaming, distribución de contenido a terceros y monetización.",
    responsibilities: [
      "Diseño e implementación de funcionalidades para Streann Studio.",
      "Distribución de contenido a múltiples plataformas mediante integraciones con APIs externas (Meta, Twitch, YouTube).",
      "Diseño e implementación de una plataforma de monetización de contenido.",
      "Gestión de incidentes, optimización de rendimiento, priorización y coordinación del equipo.",
    ],
    stack: ["Angular", "Node.js", "Express", "MongoDB", "WebSockets", "WebRTC", "AWS EC2", "S3"],
  },
  {
    company: "IPersof",
    role: "Desarrollador full-stack",
    period: "Dic 2020 — Oct 2021",
    summary: "Módulos web para un cliente de salud y una app móvil híbrida para un cliente bancario.",
    responsibilities: [
      "Desarrollo y mantenimiento de módulos de una aplicación web del sector salud.",
      "Desarrollo frontend y backend de una app móvil híbrida para un banco.",
    ],
    stack: ["Angular", "AngularJS", "Java", "Node.js"],
  },
];
