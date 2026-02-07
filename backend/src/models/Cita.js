const pool = require('../config/database');

class Cita {
    static async crear(cita) {
        const query = `
            INSERT INTO citas (alumno_id, alumno_nombre, alumno_telefono, 
            alumno_email, fecha, hora, estado, fecha_agendada, recordatorio_enviado)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?)
        `;
        
        const [result] = await pool.execute(query, [
            cita.alumnoId,
            cita.alumnoNombre,
            cita.alumnoTelefono,
            cita.alumnoEmail,
            cita.fecha,
            cita.hora,
            cita.estado,
            cita.recordatorioEnviado || 0
        ]);
        
        return result.insertId;
    }

    static async obtenerPorAlumno(alumnoId) {
        const [rows] = await pool.execute(
            'SELECT * FROM citas WHERE alumno_id = ? ORDER BY fecha DESC',
            [alumnoId]
        );
        return rows;
    }

    static async obtenerTodas(filtros = {}) {
        let query = 'SELECT * FROM citas WHERE 1=1';
        const params = [];
        
        if (filtros.estado) {
            query += ' AND estado = ?';
            params.push(filtros.estado);
        }
        
        if (filtros.fecha) {
            query += ' AND fecha = ?';
            params.push(filtros.fecha);
        }
        
        query += ' ORDER BY fecha DESC, hora DESC';
        
        const [rows] = await pool.execute(query, params);
        return rows;
    }

    static async obtenerPorFecha(fecha) {
        const [rows] = await pool.execute(
            'SELECT * FROM citas WHERE fecha = ? AND estado != "cancelada"',
            [fecha]
        );
        return rows;
    }

    static async verificarDisponibilidad(fecha, hora) {
        const [rows] = await pool.execute(
            'SELECT * FROM citas WHERE fecha = ? AND hora = ? AND estado != "cancelada"',
            [fecha, hora]
        );
        return rows.length === 0;
    }

    static async actualizarEstado(id, nuevoEstado) {
        const [result] = await pool.execute(
            'UPDATE citas SET estado = ? WHERE id = ?',
            [nuevoEstado, id]
        );
        return result.affectedRows > 0;
    }

    static async cancelar(id) {
        return await this.actualizarEstado(id, 'cancelada');
    }

    static async obtenerParaRecordatorio() {
        const [rows] = await pool.execute(`
            SELECT * FROM citas 
            WHERE DATE(fecha) = DATE(DATE_ADD(NOW(), INTERVAL 1 DAY))
            AND estado = 'pendiente'
            AND recordatorio_enviado = 0
        `);
        return rows;
    }

    static async marcarRecordatorioEnviado(id) {
        const [result] = await pool.execute(
            'UPDATE citas SET recordatorio_enviado = 1 WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }
}

module.exports = Cita;