
UNIVERSIDAD DE COSTA RICA
Sedes Regionales – Carrera de Bachillerato en Informática Empresarial
Curso: IF0009 – Desarrollo de Software IV
Ciclo Lectivo: II Ciclo 2026
Modalidad de Trabajo: Grupal (2 a 3 integrantes)
Fecha límite de entrega: 02/12/2026
Valor: 30%
Propuesta Integrada de Proyecto Final: Plataforma Empresarial Distribuida y Móvil (Contenerizada)

1. Presentación y Propósito
   El objetivo de este proyecto final es integrar la rigurosidad conceptual del plan de estudios de Desarrollo de
   Software IV con la estructura modular y los componentes del proyecto a entregar.
   Los equipos de trabajo (2 a 3 integrantes) diseñarán, implementarán y desplegarán una solución tecnológica
   multicapa y distribuida. El sistema consistirá en una Plataforma Web Administrativa y una Aplicación Móvil,
   respaldadas por un Back-end de Microservicios/API REST y contenedores virtuales con Docker.
2. Temática del Sistema (Elección Libre o Propuesta Base)
   Cada equipo podrá elegir una temática empresarial de libre selección (sujeta a aprobación del docente), como,
   por ejemplo:
   • Sistema de Gestión de Citas y Servicios Médicos/Veterinarios.
   • Plataforma de Reservas de Hospedaje y Tours.
   • Sistema de Control de Inventarios, Ventas y Envíos para PYMES.
   • Plataforma de Gestión de Eventos y Ticketing.
   • Sistema de gestión académica.
   • Sistema de inventarios y ventas.
   • Plataforma de gestión de eventos.
   • Sistema de seguimiento de proyectos.
   • Aplicación para gestión de gimnasios.
3. Arquitectura del Sistema e Infraestructura
   La arquitectura técnica combina la estructura multicapa y contenerización con el alcance web-móvil.
4. Requerimientos Funcionales y Técnicos Integrados
   A. Back-end (API REST)
   • Arquitectura en Capas: Controladores (Controllers), Capa de Negocio/Servicios (Services) y Capa de
   Persistencia/Acceso a Datos (Repositories/ORM).
   • Operaciones CRUD: Implementación de operaciones REST completas (GET, POST, PUT, DELETE) para el
   módulo principal y módulos complementarios, con soporte para paginación y limitación de resultados.
   • Manejo HTTP y Excepciones: Uso adecuado de verbos, respuestas JSON estandarizadas, validación de
   entradas y manejo centralizado de errores.
   • Seguridad y Sesiones: Autenticación y autorización mediante JWT (JSON Web Tokens), roles de usuario y
   encriptado/hash de contraseñas.
   • Pruebas y Documentación: Pruebas unitarias en servicios de negocio e integración de Swagger/OpenAPI
   para la documentación de la API.
   B. Front-end Web (SPA - Angular / Framework a elección)
   • Componentes Principales: Módulo de Login, Dashboard de métricas, Gestión de Usuarios, Módulo
   Principal y Módulos Complementarios.
   • Técnicas Web: Uso de Routing, Guards de protección de rutas, Signal Forms, Interceptors para inyección
   de JWT y consumo asíncrono de la API REST.
   • Maquetación y Accesibilidad: Diseño semántico HTML5, responsivo (CSS Grid / Flexbox) y adherencia a
   criterios de usabilidad (UX) y accesibilidad (A11y).
   C. Aplicación Móvil
   • Consumo de API: Integración con los endpoints del Back-end para la gestión de datos clave.
   • Uso de Hardware: Incorporación funcional de al menos un componente del dispositivo (Cámara para
   escaneo/fotos, GPS para ubicación o almacenamiento local).
   D. Contenerización y Entorno (Docker)
   • Docker Compose: Configuración y orquestación de al menos tres contenedores independientes:
5. Contenedor de Base de Datos Relacional.
6. Contenedor de la API REST / Back-end.
7. Contenedor del cliente Front-end Web.
   • El entorno debe levantarse mediante el comando docker-compose up -d.
   E. Módulo de Reportes
   • Generación de al menos 4 reportes interactivos con métricas, gráficos o exportación de datos (p. ej.,
   registros por período, estadísticas de uso, indicadores clave de desempeño).
8. Documentación y Entregables Requeridos
9. Código Fuente Completo: Alojado en un repositorio Git con historial de commits de todos los miembros
   del equipo.
10. Scripts SQL: Scripts de creación de tablas, llaves primarias/foráneas e inserción de datos iniciales
    (seeders).
11. Configuración Docker: Archivo docker-compose.yml y Dockerfile por servicio funcional.
12. Documento Técnico: Introducción, arquitectura, diagrama de componentes, modelo E-R, diseño de API
    (Swagger/Postman) y manual de instalación/configuración Docker.
13. Manual de Usuario: Guía ilustrada de acceso, administración y uso de los módulos del sistema.
14. Video Demostrativo: Grabación de 10 a 15 minutos explicando el funcionamiento técnico y la ejecución
    con Docker.
15. Rúbrica de Evaluación Ponderada
    Criterio Descripción Porcentaje
    Diseño y Persistencia de BD Normalización, integridad referencial, scripts y manejo de persistencia. 10%
    API REST / Back-end Arquitectura en capas, servicios CRUD, manejo de excepciones y
    pruebas unitarias.
    20%
    Front-end Web (SPA) Estructura modular, diseño responsivo, UX/UI, routing y consumo de
    APIs.
    20%
    Aplicación Móvil Interfaz adaptada, integración con API y uso funcional de hardware. 15%
    Dockerización y Despliegue Orquestación mediante Docker Compose y publicación en servidor
    Cloud.
    10%
    Seguridad (JWT y Roles) Autenticación basada en tokens, hash de claves y validaciones
    cliente/servidor.
    10%
    Documentación y Manuales Documento técnico, especificación de API, manuales y repositorio Git. 8%
    Defensa y Demostración Exposición oral, dominio del código individual y video demostrativo. 7%
    Tota
