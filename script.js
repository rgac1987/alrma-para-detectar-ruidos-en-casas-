// Sistema de Alarma para Casa - Detección de Audio con Teachable Machine
// Configuración del modelo de Teachable Machine
const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/R77wu6Nsb/';

// Variables globales
let recognizer;
let isListening = false;
let isAlertMode = false;
let lastEmailSent = 0;
const EMAIL_COOLDOWN = 30000; // 30 segundos de enfriamiento
const CONFIDENCE_THRESHOLD = 0.6; // Umbral de confianza reducido para mejor detección

// Elementos del DOM
let statusElement;
let confidenceElement;
let startBtn;
let stopBtn;
let testBtn;
let altBtn;
let personNameInput;
let formspreeForm;

// Variables de p5.js
let houseX, houseY, houseWidth, houseHeight;
let alertAnimation = 0;
let backgroundAnimation = 0;
let testMode = false; // Modo de prueba para simular detección

function setup() {
    // Crear canvas
    let canvas = createCanvas(400, 300);
    canvas.parent('canvas');
    
    // Configurar posición y tamaño de la casa
    houseX = width / 2 - 100;
    houseY = height / 2 - 80;
    houseWidth = 200;
    houseHeight = 160;
    
    // Obtener elementos del DOM
    statusElement = document.getElementById('status');
    confidenceElement = document.getElementById('confidence');
    startBtn = document.getElementById('startBtn');
    stopBtn = document.getElementById('stopBtn');
    testBtn = document.getElementById('testBtn');
    altBtn = document.getElementById('altBtn');
    personNameInput = document.getElementById('personName');
    formspreeForm = document.getElementById('formspree-form');
    
    // Configurar event listeners
    startBtn.addEventListener('click', startListening);
    stopBtn.addEventListener('click', stopListening);
    testBtn.addEventListener('click', testDetection);
    altBtn.addEventListener('click', () => {
        if (!isListening) {
            initAudioDetection();
        }
    });
    
    // Configurar controles de teclado
    document.addEventListener('keydown', handleKeyPress);
    
    // Inicializar el reconocedor
    initRecognizer();
}

function draw() {
    // Fondo animado
    backgroundAnimation += 0.01;
    let skyColor = isAlertMode ? 
        color(255, 100 + sin(backgroundAnimation) * 50, 100 + sin(backgroundAnimation) * 50) :
        color(135, 206, 235);
    background(skyColor);
    
    // Dibujar nubes
    drawClouds();
    
    // Dibujar césped
    fill(34, 139, 34);
    rect(0, height - 50, width, 50);
    
    // Dibujar casa según el estado
    if (isAlertMode) {
        drawAlertHouse();
    } else {
        drawNormalHouse();
    }
    
    // Actualizar animación de alerta
    if (isAlertMode) {
        alertAnimation += 0.1;
    }
    
    // Dibujar información de debug
    if (testMode) {
        drawDebugInfo();
    }
}

function drawNormalHouse() {
    // Sombra de la casa
    fill(0, 0, 0, 30);
    rect(houseX + 5, houseY + 5, houseWidth, houseHeight);
    
    // Casa base con gradiente
    fill(139, 69, 19); // Marrón
    rect(houseX, houseY, houseWidth, houseHeight);
    
    // Detalles de la casa
    fill(101, 67, 33); // Marrón más oscuro
    rect(houseX + 10, houseY + 10, houseWidth - 20, 5); // Línea decorativa
    
    // Techo con sombra
    fill(0, 0, 0, 20);
    triangle(houseX - 15, houseY + 5, houseX + houseWidth/2, houseY - 55, houseX + houseWidth + 15, houseY + 5);
    
    fill(178, 34, 34); // Rojo
    triangle(houseX - 20, houseY, houseX + houseWidth/2, houseY - 60, houseX + houseWidth + 20, houseY);
    
    // Chimenea
    fill(80, 80, 80);
    rect(houseX + houseWidth - 30, houseY - 40, 15, 25);
    fill(255, 0, 0);
    rect(houseX + houseWidth - 32, houseY - 42, 19, 5);
    
    // Puerta con detalles
    fill(101, 67, 33); // Marrón oscuro
    rect(houseX + houseWidth/2 - 15, houseY + houseHeight - 60, 30, 60);
    
    // Manija de la puerta
    fill(255, 215, 0);
    circle(houseX + houseWidth/2 + 8, houseY + houseHeight - 30, 4);
    
    // Ventanas (apagadas) con marco más detallado
    fill(70, 70, 70); // Gris oscuro
    rect(houseX + 20, houseY + 20, 40, 40);
    rect(houseX + houseWidth - 60, houseY + 20, 40, 40);
    
    // Marco de ventanas más grueso
    stroke(0);
    strokeWeight(3);
    line(houseX + 20, houseY + 40, houseX + 60, houseY + 40);
    line(houseX + 40, houseY + 20, houseX + 40, houseY + 60);
    line(houseX + houseWidth - 60, houseY + 40, houseX + houseWidth - 20, houseY + 40);
    line(houseX + houseWidth - 40, houseY + 20, houseX + houseWidth - 40, houseY + 60);
    noStroke();
    
    // Ventana del ático
    fill(70, 70, 70);
    rect(houseX + houseWidth/2 - 15, houseY - 30, 30, 20);
    stroke(0);
    strokeWeight(2);
    line(houseX + houseWidth/2, houseY - 30, houseX + houseWidth/2, houseY - 10);
    line(houseX + houseWidth/2 - 15, houseY - 20, houseX + houseWidth/2 + 15, houseY - 20);
    noStroke();
}

function drawAlertHouse() {
    // Efecto de parpadeo más intenso
    let flashIntensity = sin(alertAnimation * 4) * 0.4 + 0.6;
    let redFlash = sin(alertAnimation * 6) * 0.3 + 0.7;
    
    // Sombra de la casa (roja en alerta)
    fill(255 * redFlash, 0, 0, 50);
    rect(houseX + 5, houseY + 5, houseWidth, houseHeight);
    
    // Casa base con efecto de parpadeo
    fill(139 * flashIntensity, 69 * flashIntensity, 19 * flashIntensity);
    rect(houseX, houseY, houseWidth, houseHeight);
    
    // Detalles de la casa
    fill(101 * flashIntensity, 67 * flashIntensity, 33 * flashIntensity);
    rect(houseX + 10, houseY + 10, houseWidth - 20, 5);
    
    // Techo con efecto rojo
    fill(255 * redFlash, 34 * flashIntensity, 34 * flashIntensity);
    triangle(houseX - 20, houseY, houseX + houseWidth/2, houseY - 60, houseX + houseWidth + 20, houseY);
    
    // Chimenea con humo de alerta
    fill(80, 80, 80);
    rect(houseX + houseWidth - 30, houseY - 40, 15, 25);
    fill(255 * redFlash, 0, 0);
    rect(houseX + houseWidth - 32, houseY - 42, 19, 5);
    
    // Humo de alerta
    push();
    translate(houseX + houseWidth - 22, houseY - 42);
    fill(255, 255, 255, 100);
    for(let i = 0; i < 3; i++) {
        let smokeY = -sin(alertAnimation * 2 + i) * 10 - i * 5;
        circle(sin(alertAnimation + i) * 3, smokeY, 8 - i * 2);
    }
    pop();
    
    // Puerta
    fill(101 * flashIntensity, 67 * flashIntensity, 33 * flashIntensity);
    rect(houseX + houseWidth/2 - 15, houseY + houseHeight - 60, 30, 60);
    
    // Manija de la puerta (brillante en alerta)
    fill(255, 255, 0);
    circle(houseX + houseWidth/2 + 8, houseY + houseHeight - 30, 6);
    
    // Ventanas encendidas (amarillas parpadeantes)
    let lightIntensity = sin(alertAnimation * 8) * 0.5 + 0.5;
    fill(255, 255, 0, lightIntensity * 255);
    rect(houseX + 20, houseY + 20, 40, 40);
    rect(houseX + houseWidth - 60, houseY + 20, 40, 40);
    
    // Ventana del ático encendida
    fill(255, 255, 0, lightIntensity * 255);
    rect(houseX + houseWidth/2 - 15, houseY - 30, 30, 20);
    
    // Marco de ventanas rojo parpadeante
    stroke(255 * redFlash, 0, 0);
    strokeWeight(4);
    line(houseX + 20, houseY + 40, houseX + 60, houseY + 40);
    line(houseX + 40, houseY + 20, houseX + 40, houseY + 60);
    line(houseX + houseWidth - 60, houseY + 40, houseX + houseWidth - 20, houseY + 40);
    line(houseX + houseWidth - 40, houseY + 20, houseX + houseWidth - 40, houseY + 60);
    line(houseX + houseWidth/2, houseY - 30, houseX + houseWidth/2, houseY - 10);
    line(houseX + houseWidth/2 - 15, houseY - 20, houseX + houseWidth/2 + 15, houseY - 20);
    noStroke();
    
    // Dibujar símbolo de alarma
    drawAlarmSymbol();
    
    // Efectos de partículas de alerta
    drawAlertParticles();
}

function drawAlarmSymbol() {
    // Símbolo de alarma (triángulo con exclamación)
    push();
    translate(houseX + houseWidth/2, houseY - 80);
    
    // Efecto de rotación
    rotate(sin(alertAnimation * 10) * 0.1);
    
    // Triángulo de alerta parpadeante
    let flash = sin(alertAnimation * 12) * 0.5 + 0.5;
    fill(255 * flash, 0, 0);
    stroke(255, 255, 255);
    strokeWeight(3);
    triangle(0, -25, -20, 15, 20, 15);
    
    // Exclamación
    fill(255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(20);
    text('!', 0, -5);
    
    // Efecto de ondas
    stroke(255, 0, 0, 100);
    strokeWeight(2);
    noFill();
    for(let i = 1; i <= 3; i++) {
        let waveSize = 30 + i * 10 + sin(alertAnimation * 8) * 5;
        circle(0, 0, waveSize);
    }
    noStroke();
    pop();
}

function drawClouds() {
    fill(255, 255, 255, 200);
    noStroke();
    
    // Nube 1
    let cloud1X = 50 + sin(backgroundAnimation * 0.5) * 20;
    let cloud1Y = 30 + sin(backgroundAnimation * 0.3) * 10;
    drawCloud(cloud1X, cloud1Y, 40);
    
    // Nube 2
    let cloud2X = 300 + sin(backgroundAnimation * 0.7) * 15;
    let cloud2Y = 20 + sin(backgroundAnimation * 0.4) * 8;
    drawCloud(cloud2X, cloud2Y, 35);
    
    // Nube 3
    let cloud3X = 200 + sin(backgroundAnimation * 0.3) * 25;
    let cloud3Y = 50 + sin(backgroundAnimation * 0.6) * 12;
    drawCloud(cloud3X, cloud3Y, 30);
}

function drawCloud(x, y, size) {
    push();
    translate(x, y);
    circle(0, 0, size);
    circle(-size/3, 0, size * 0.8);
    circle(size/3, 0, size * 0.8);
    circle(0, -size/4, size * 0.6);
    circle(-size/6, -size/6, size * 0.5);
    circle(size/6, -size/6, size * 0.5);
    pop();
}

function drawAlertParticles() {
    push();
    fill(255, 255, 0, 150);
    noStroke();
    
    for(let i = 0; i < 10; i++) {
        let particleX = houseX + random(houseWidth);
        let particleY = houseY - 20 - random(50);
        let particleSize = random(3, 8);
        let particleAlpha = sin(alertAnimation * 4 + i) * 0.5 + 0.5;
        
        fill(255, 255, 0, particleAlpha * 150);
        circle(particleX, particleY, particleSize);
    }
    pop();
}

function drawDebugInfo() {
    push();
    fill(0, 0, 0, 150);
    rect(10, 10, 250, 120);
    fill(255);
    textAlign(LEFT);
    textSize(12);
    text(`Modo: ${isListening ? 'Escuchando' : 'Detenido'}`, 20, 30);
    text(`Alerta: ${isAlertMode ? 'ACTIVA' : 'Normal'}`, 20, 50);
    text(`Test Mode: ON`, 20, 70);
    text(`Presiona T para probar`, 20, 90);
    text(`Solo chasquidos activan alarma`, 20, 110);
    text(`Ruido ambiente = Normal`, 20, 130);
    pop();
}

// Inicializar el reconocedor de Teachable Machine
async function initRecognizer() {
    try {
        console.log('Inicializando reconocedor...');
        
        // Crear el reconocedor con configuración mejorada
        recognizer = speechCommands.create('BROWSER_FFT');
        
        // Cargar el modelo personalizado
        await recognizer.ensureModelLoaded();
        
        console.log('Modelo cargado correctamente');
        
        // Configurar el reconocimiento
        recognizer.listen((result) => {
            console.log('Resultado de reconocimiento:', result);
            
            if (result.scores && result.scores.length >= 2) {
                const scores = result.scores;
                // Asumir que las clases están en orden: [ruido_ambiente, chasquidos]
                const noiseScore = scores[0]; // Ruido ambiente
                const clickScore = scores[1]; // Chasquidos
                
                // Actualizar confianza mostrada
                const maxConfidence = Math.max(noiseScore, clickScore);
                confidenceElement.textContent = `Confianza: ${Math.round(maxConfidence * 100)}%`;
                
                console.log(`Ruido: ${noiseScore.toFixed(3)}, Chasquidos: ${clickScore.toFixed(3)}`);
                
                // Verificar si se detectó chasquido
                if (clickScore > CONFIDENCE_THRESHOLD) {
                    console.log('¡Chasquido detectado por Teachable Machine!');
                    activateAlert();
                } else if (noiseScore > 0.8 && clickScore < 0.3) {
                    // Solo desactivar si hay alta confianza de ruido ambiente Y baja confianza de chasquidos
                    deactivateAlert();
                }
                // No desactivar con ruido ambiente normal - solo con chasquidos específicos
            }
        }, {
            includeSpectrogram: true,
            probabilityThreshold: 0.3,
            invokeCallbackOnNoiseAndUnknown: true,
            overlapFactor: 0.5
        });
        
        console.log('Reconocedor inicializado correctamente');
        updateStatus('Modelo cargado. Listo para iniciar detección.', 'normal');
        
    } catch (error) {
        console.error('Error al inicializar el reconocedor:', error);
        updateStatus('Error al cargar Teachable Machine. Intentando detección alternativa...', 'error');
        
        // Intentar detección alternativa
        setTimeout(() => {
            initAudioDetection();
        }, 1000);
    }
}

// Activar modo de alerta
function activateAlert() {
    if (!isAlertMode) {
        isAlertMode = true;
        updateStatus('¡ALERTA! Chasquido detectado', 'alert');
        
        // Enviar correo si ha pasado suficiente tiempo
        const now = Date.now();
        if (now - lastEmailSent > EMAIL_COOLDOWN) {
            sendAlertEmail();
            lastEmailSent = now;
        }
    }
}

// Desactivar modo de alerta
function deactivateAlert() {
    if (isAlertMode) {
        isAlertMode = false;
        updateStatus('Estado: Normal', 'normal');
    }
}

// Actualizar estado visual
function updateStatus(message, type) {
    statusElement.textContent = message;
    statusElement.className = `status-${type}`;
    
    // Agregar información adicional sobre el comportamiento
    if (type === 'listening') {
        statusElement.textContent += ' - Solo chasquidos activan alarma';
    }
}

// Iniciar escucha
function startListening() {
    if (!isListening) {
        isListening = true;
        startBtn.disabled = true;
        stopBtn.disabled = false;
        updateStatus('Escuchando... Permite el acceso al micrófono', 'listening');
        
        // Si tenemos reconocedor de Teachable Machine, usarlo
        if (recognizer) {
            recognizer.start();
        } else {
            // Usar detección alternativa
            initAudioDetection();
        }
    }
}

// Detener escucha
function stopListening() {
    if (isListening) {
        isListening = false;
        startBtn.disabled = false;
        stopBtn.disabled = true;
        updateStatus('Detección detenida', 'normal');
        isAlertMode = false;
        
        // Si tenemos reconocedor de Teachable Machine, detenerlo
        if (recognizer) {
            recognizer.stop();
        }
    }
}

// Enviar correo de alerta
async function sendAlertEmail() {
    try {
        const personName = personNameInput.value || 'Usuario';
        
        // Actualizar campos del formulario
        document.getElementById('formName').value = personName;
        document.getElementById('formMessage').value = 'Señal detectada en la casa';
        
        // Enviar formulario
        const formData = new FormData(formspreeForm);
        const response = await fetch(formspreeForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            console.log('Correo enviado correctamente');
            updateStatus('¡ALERTA! Chasquido detectado - Correo enviado', 'alert');
        } else {
            console.error('Error al enviar correo');
        }
        
    } catch (error) {
        console.error('Error al enviar correo:', error);
    }
}

// Función para cambiar la URL del modelo (para personalización)
function updateModelURL(newURL) {
    console.log('Para cambiar la URL del modelo, actualiza la variable MODEL_URL en la línea 2 del archivo script.js');
    console.log('URL actual:', MODEL_URL);
    console.log('Nueva URL sugerida:', newURL);
}

// Función para cambiar el endpoint de FormSpree (para personalización)
function updateFormspreeEndpoint(newEndpoint) {
    console.log('Para cambiar el endpoint de FormSpree, actualiza el atributo action del formulario en index.html');
    console.log('Endpoint actual:', formspreeForm.action);
    console.log('Nuevo endpoint sugerido:', newEndpoint);
}

// Manejar controles de teclado
function handleKeyPress(event) {
    switch(event.key.toLowerCase()) {
        case 't':
            if (testMode) {
                console.log('Simulando detección de chasquido...');
                activateAlert();
                setTimeout(() => {
                    deactivateAlert();
                }, 3000);
            }
            break;
        case 'r':
            // Reiniciar detección
            if (isListening) {
                stopListening();
                setTimeout(() => {
                    startListening();
                }, 1000);
            }
            break;
        case ' ':
            // Espacio para alternar detección
            event.preventDefault();
            if (isListening) {
                stopListening();
            } else {
                startListening();
            }
            break;
    }
}

// Función para probar la detección manualmente
function testDetection() {
    console.log('Probando detección manual...');
    activateAlert();
    setTimeout(() => {
        deactivateAlert();
    }, 3000);
}

// Función alternativa de detección de audio usando Web Audio API
function initAudioDetection() {
    try {
        // Crear contexto de audio
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Crear analizador
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        
        // Crear fuente de micrófono
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                const source = audioContext.createMediaStreamSource(stream);
                source.connect(analyser);
                
                // Función de análisis de audio
                function analyzeAudio() {
                    if (!isListening) return;
                    
                    const bufferLength = analyser.frequencyBinCount;
                    const dataArray = new Uint8Array(bufferLength);
                    analyser.getByteFrequencyData(dataArray);
                    
                    // Calcular energía promedio
                    let sum = 0;
                    for (let i = 0; i < bufferLength; i++) {
                        sum += dataArray[i];
                    }
                    const average = sum / bufferLength;
                    
                    // Calcular energía en frecuencias altas (chasquidos)
                    let highFreqSum = 0;
                    for (let i = Math.floor(bufferLength * 0.7); i < bufferLength; i++) {
                        highFreqSum += dataArray[i];
                    }
                    const highFreqAverage = highFreqSum / (bufferLength * 0.3);
                    
                    // Calcular energía en frecuencias medias (ruido ambiente)
                    let midFreqSum = 0;
                    for (let i = Math.floor(bufferLength * 0.3); i < Math.floor(bufferLength * 0.7); i++) {
                        midFreqSum += dataArray[i];
                    }
                    const midFreqAverage = midFreqSum / (bufferLength * 0.4);
                    
                    // Actualizar confianza mostrada
                    const confidence = Math.min(average / 100, 1);
                    confidenceElement.textContent = `Confianza: ${Math.round(confidence * 100)}%`;
                    
                    // Detectar chasquidos: alta frecuencia debe ser significativamente mayor que media frecuencia
                    const freqRatio = highFreqAverage / (midFreqAverage + 1); // +1 para evitar división por cero
                    
                    if (highFreqAverage > 60 && average > 40 && freqRatio > 1.5) {
                        console.log(`¡Chasquido detectado! Alta: ${highFreqAverage.toFixed(1)}, Media: ${midFreqAverage.toFixed(1)}, Ratio: ${freqRatio.toFixed(2)}`);
                        activateAlert();
                    } else if (average < 10) {
                        // Solo desactivar si hay silencio total
                        deactivateAlert();
                    }
                    // No desactivar con ruido ambiente normal - solo con chasquidos específicos
                    
                    requestAnimationFrame(analyzeAudio);
                }
                
                // Iniciar análisis
                analyzeAudio();
                
                console.log('Detección de audio alternativa iniciada');
                updateStatus('Detección de audio alternativa activa', 'listening');
                
            })
            .catch(error => {
                console.error('Error al acceder al micrófono:', error);
                updateStatus('Error al acceder al micrófono. Usando modo de prueba.', 'error');
                testMode = true;
            });
            
    } catch (error) {
        console.error('Error al inicializar detección de audio:', error);
        updateStatus('Error al inicializar audio. Usando modo de prueba.', 'error');
        testMode = true;
    }
}
