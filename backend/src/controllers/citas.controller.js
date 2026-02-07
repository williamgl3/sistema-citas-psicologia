const Cita = require('../models/Cita');
const Alumno = require('../models/Alumno');

exports.agendarCita = async (req, res) => {
    try {
        const { fecha, hora } = req.body;
        const alumnoId = req.user.id;
        
        // Verificar disponibilidad
        const disponible = await Cita.verificarDisponibilidad(fecha, hora);
        if (!disponible) {
            return res.status(400).json({ error: 'Este horario ya está ocupado' });
        }
        
        // Obtener información del alumno
        const alumno = await Alumno.obtenerPorId(alumnoId);
        if (!alumno) {
            return res.status(404).json({ error: 'Alumno no encontrado' });
        }
        
        const cita = {
            alumnoId,
            alumnoNombre: `${alumno.nombre} ${alumno.apellido_paterno} ${alumno.apellido_materno}`,
            alumnoTelefono: alumno.telefono,
            alumnoEmail: alumno.email,
            fecha,
            hora,
            estado: 'pendiente'
        };
        
        const citaId = await Cita.crear(cita);
        
        res.status(201).json({ 
            success: true, 
            message: 'Cita agendada exitosamente',
            citaId 
        });
    } catch (error) {
        console.error('Error agendando cita:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.obtenerMisCitas = async (req, res) => {
    try {
        const citas = await Cita.obtenerPorAlumno(req.user.id);
        res.json(citas);
    } catch (error) {
        console.error('Error obteniendo citas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.obtenerTodasCitas = async (req, res) => {
    try {
        const { estado, fecha } = req.query;
        const filtros = {};
        
        if (estado) filtros.estado = estado;
        if (fecha) filtros.fecha = fecha;
        
        const citas = await Cita.obtenerTodas(filtros);
        res.json(citas);
    } catch (error) {
        console.error('Error obteniendo citas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.obtenerCitasPorFecha = async (req, res) => {
    try {
        const { fecha } = req.params;
        const citas = await Cita.obtenerPorFecha(fecha);
        res.json(citas);
    } catch (error) {
        console.error('Error obteniendo citas por fecha:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.cancelarMiCita = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar que la cita pertenezca al alumno
        const citas = await Cita.obtenerPorAlumno(req.user.id);
        const cita = citas.find(c => c.id == id);
        
        if (!cita) {
            return res.status(403).json({ error: 'No tienes permiso para cancelar esta cita' });
        }
        
        const cancelada = await Cita.cancelar(id);
        
        if (cancelada) {
            res.json({ success: true, message: 'Cita cancelada exitosamente' });
        } else {
            res.status(404).json({ error: 'Cita no encontrada' });
        }
    } catch (error) {
        console.error('Error cancelando cita:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.actualizarEstadoCita = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        
        const estadosValidos = ['pendiente', 'confirmada', 'cancelada'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ error: 'Estado no válido' });
        }
        
        const actualizada = await Cita.actualizarEstado(id, estado);
        
        if (actualizada) {
            res.json({ success: true, message: `Cita ${estado}` });
        } else {
            res.status(404).json({ error: 'Cita no encontrada' });
        }
    } catch (error) {
        console.error('Error actualizando cita:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};