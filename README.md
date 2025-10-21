# 🏠 Sistema de Alarma para Casa - Detección de Audio

Una aplicación web completa que utiliza inteligencia artificial para detectar sonidos específicos (chasquidos) y activar un sistema de alarma visual con notificaciones por correo electrónico.

## ✨ Características

- **Detección de Audio en Tiempo Real**: Utiliza Teachable Machine para clasificar sonidos
- **Visualización Interactiva**: Casa dibujada con p5.js que cambia de estado según la detección
- **Notificaciones Automáticas**: Envío de correos electrónicos via FormSpree cuando se detecta una alerta
- **Interfaz Responsiva**: Diseño moderno y adaptable a diferentes dispositivos
- **Control de Enfriamiento**: Evita envíos múltiples de correos en corto tiempo

## 🚀 Instalación y Configuración

### 1. Configurar Teachable Machine

1. Ve a [Teachable Machine](https://teachablemachine.withgoogle.com/)
2. Crea un nuevo proyecto de Audio
3. Entrena tu modelo con dos clases:
   - **Ruido ambiente**: Sonidos normales del entorno
   - **Chasquidos**: Sonidos de palmadas, chasquidos o ruidos de alerta
4. Exporta el modelo en formato TensorFlow.js
5. Copia la URL del modelo (debería terminar en `/model.json`)

### 2. Configurar FormSpree

1. Ve a [FormSpree](https://formspree.io/)
2. Crea una cuenta gratuita
3. Crea un nuevo formulario
4. Copia el endpoint del formulario (formato: `https://formspree.io/f/YOUR_FORM_ID`)

### 3. Personalizar la Aplicación

#### Cambiar URL del Modelo

En el archivo `script.js`, línea 2:

```javascript
const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/TU_MODELO_AQUI/';
```

#### Cambiar Endpoint de FormSpree

En el archivo `index.html`, línea 45:

```html
<form id="formspree-form" action="https://formspree.io/f/TU_FORM_ID_AQUI" method="POST" style="display: none;">
```

### 4. Ejecutar la Aplicación

#### Opción 1: Servidor Local

```bash
# Usando Python 3
python -m http.server 8000

# Usando Node.js (si tienes http-server instalado)
npx http-server

# Usando PHP
php -S localhost:8000
```

Luego abre `http://localhost:8000` en tu navegador.

#### Opción 2: Despliegue en GitHub Pages

1. Sube todos los archivos a un repositorio de GitHub
2. Ve a Settings > Pages
3. Selecciona "Deploy from a branch" y elige "main"
4. Tu aplicación estará disponible en `https://tu-usuario.github.io/tu-repositorio`

#### Opción 3: Despliegue en Vercel

1. Instala Vercel CLI: `npm i -g vercel`
2. En la carpeta del proyecto ejecuta: `vercel`
3. Sigue las instrucciones para desplegar

## 🎮 Uso

1. **Iniciar la Aplicación**: Abre `index.html` en tu navegador
2. **Configurar Nombre**: Ingresa tu nombre en el campo correspondiente
3. **Iniciar Detección**: Haz clic en "Iniciar Detección"
4. **Permitir Micrófono**: Autoriza el acceso al micrófono cuando se solicite
5. **Probar la Alarma**: Haz chasquidos o palmadas para activar la alarma
6. **Verificar Correo**: Revisa tu bandeja de entrada para confirmar la recepción del correo

## 🔧 Configuración Avanzada

### Ajustar Umbral de Confianza

En `script.js`, línea 6:

```javascript
const CONFIDENCE_THRESHOLD = 0.75; // Cambia este valor (0.0 - 1.0)
```

### Modificar Tiempo de Enfriamiento

En `script.js`, línea 5:

```javascript
const EMAIL_COOLDOWN = 30000; // Tiempo en milisegundos (30 segundos)
```

### Personalizar Mensaje de Correo

En `script.js`, línea 150:

```javascript
document.getElementById('formMessage').value = 'Tu mensaje personalizado aquí';
```

## 📁 Estructura del Proyecto

```
sistema-alarma-casa/
├── index.html          # Página principal
├── script.js           # Lógica de la aplicación
├── styles.css          # Estilos CSS
└── README.md           # Este archivo
```

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura de la página
- **CSS3**: Estilos y diseño responsivo
- **JavaScript**: Lógica de la aplicación
- **p5.js**: Librería para gráficos y animaciones
- **TensorFlow.js**: Framework de machine learning
- **Teachable Machine**: Entrenamiento del modelo de IA
- **FormSpree**: Servicio de envío de correos

## 🔍 Solución de Problemas

### El micrófono no funciona
- Verifica que el navegador tenga permisos de micrófono
- Asegúrate de usar HTTPS en producción
- Prueba en un navegador diferente

### El modelo no carga
- Verifica que la URL del modelo sea correcta
- Comprueba tu conexión a internet
- Revisa la consola del navegador para errores

### Los correos no se envían
- Verifica que el endpoint de FormSpree sea correcto
- Comprueba que el formulario esté configurado correctamente
- Revisa la bandeja de spam

### La detección no es precisa
- Entrena mejor tu modelo en Teachable Machine
- Ajusta el umbral de confianza
- Graba más ejemplos de cada clase

## 📝 Notas Importantes

- **Permisos de Micrófono**: La aplicación requiere acceso al micrófono para funcionar
- **HTTPS**: En producción, la aplicación debe ejecutarse sobre HTTPS para acceder al micrófono
- **Navegadores Compatibles**: Chrome, Firefox, Safari y Edge (versiones recientes)
- **Límites de FormSpree**: La versión gratuita tiene límites de envío

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si encuentras algún error o tienes ideas para mejorar la aplicación, no dudes en crear un issue o pull request.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la sección de Solución de Problemas
2. Verifica que todas las configuraciones sean correctas
3. Consulta la documentación de [Teachable Machine](https://teachablemachine.withgoogle.com/docs)
4. Revisa la documentación de [FormSpree](https://formspree.io/docs)

---

**¡Disfruta usando tu sistema de alarma inteligente! 🏠🔔**
