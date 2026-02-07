const Alumno = require('../models/Alumno');

exports.registrarAlumno = async (req, res) => {
    try {
        const { nombre, apellidoP, apellidoM, numeroControl, carrera, semestre, telefono, email } = req.body;
        
        // Verificar si ya existe
        const existe = await Alumno.obtenerPorNumeroControl(numeroControl);
        if (existe) {
            return res.status(400).json({ error: 'Ya existe un alumno con ese número de control' });
        }
        
        const alumnoId = await Alumno.crear({
            nombre,
            apellidoP,
            apellidoM,
            numeroControl,
            carrera,
            semestre,
            telefono,
            email
        });
        
        res.status(201).json({ 
            success: true, 
            message: 'Alumno registrado exitosamente',
            alumnoId 
        });
    } catch (error) {
        console.error('Error registrando alumno:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.obtenerAlumnos = async (req, res) => {
    try {
        const { busqueda } = req.query;
        let alumnos;
        
        if (busqueda) {
            alumnos = await Alumno.buscar(busqueda);
        } else {
            alumnos = await Alumno.obtenerTodos();
        }
        
        res.json(alumnos);
    } catch (error) {
        console.error('Error obteniendo alumnos:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.obtenerAlumnoPorId = async (req, res) => {
    try {
        const alumno = await Alumno.obtenerPorId(req.params.id);
        
        if (!alumno) {
            return res.status(404).json({ error: 'Alumno no encontrado' });
        }
        
        res.json(alumno);
    } catch (error) {
        console.error('Error obteniendo alumno:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};