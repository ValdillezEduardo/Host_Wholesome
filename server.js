const dns = require('dns'); 
dns.setDefaultResultOrder('ipv4first');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir el frontend estático
app.use(express.static(path.join(__dirname)));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// CONEXIÓN A MONGO DB ATLAS
const MONGO_URI = "mongodb://admin:Wholesome2026@ac-9bozwcb-shard-00-00.kpmac8y.mongodb.net:27017,ac-9bozwcb-shard-00-01.kpmac8y.mongodb.net:27017,ac-9bozwcb-shard-00-02.kpmac8y.mongodb.net:27017/H_Wholesome0903?ssl=true&replicaSet=atlas-d17k54-shard-0&authSource=admin&appName=Cluster0";
mongoose.connect(MONGO_URI)
  .then(() => console.log("¡Conectado exitosamente a MongoDB Atlas!"))
  .catch(err => console.error("Error al conectar a MongoDB:", err));

// =================================================================
//   DEFINICIÓN DE MODELOS (Esquemas flexibles para tus colecciones)
// =================================================================
const EsquemaLibre = new mongoose.Schema({}, { versionKey: false, strict: false });

// Creamos los modelos vinculándolos estrictamente a los nombres reales de tus colecciones en Atlas
const modelos = {
    medicos: mongoose.model('Medico', EsquemaLibre, 'Medicos'),
    pacientes: mongoose.model('Paciente', EsquemaLibre, 'Pacientes'),
    citas: mongoose.model('Cita', EsquemaLibre, 'Citas'),
    enfermeras: mongoose.model('Enfermera', EsquemaLibre, 'Enfermeras'),
    intendentes: mongoose.model('Intendente', EsquemaLibre, 'Intendentes')
};

// Función auxiliar para detectar automáticamente qué colección pide la página web
const obtenerModelo = (nombreColeccion) => {
    const modelo = modelos[nombreColeccion.toLowerCase()];
    if (!modelo) throw new Error(`La colección '${nombreColeccion}' no está registrada en el servidor.`);
    return modelo;
};

// =================================================================
//         RUTAS DEL CRUD DINÁMICAS (Para todas las colecciones)
// =================================================================

// 1. CREAR (POST) - Sirve para /api/pacientes, /api/medicos, etc.
app.post('/api/:coleccion', async (req, res) => {
  try {
    const Modelo = obtenerModelo(req.params.coleccion);
    const nuevoDocumento = new Modelo(req.body);
    await nuevoDocumento.save();
    res.status(201).json(nuevoDocumento);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// 2. LEER TODO (GET)
app.get('/api/:coleccion', async (req, res) => {
  try {
    const Modelo = obtenerModelo(req.params.coleccion);
    const documentos = await Modelo.find();
    res.json(documentos);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// 3. ACTUALIZAR POR ID (PUT)
app.put('/api/:coleccion/:id', async (req, res) => {
  try {
    const Modelo = obtenerModelo(req.params.coleccion);
    const actualizado = await Modelo.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(actualizado);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// 4. BORRAR POR ID (DELETE)
app.delete('/api/:coleccion/:id', async (req, res) => {
  try {
    const Modelo = obtenerModelo(req.params.coleccion);
    await Modelo.findByIdAndDelete(req.params.id);
    res.json({ mensaje: "Documento eliminado con éxito" });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Encender servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor backend corriendo en puerto ${PORT}`));