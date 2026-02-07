const pool = require('../config/database');

class Alumno {
    static async crear(alumno) {
        const query = `
            INSERT INTO alumnos (nombre, apellido_paterno, apellido_materno, 
            numero_control, carrera, semestre, telefono, email, fecha_registro)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `;
        
        const [result] = await pool.execute(query, [
            alumno.nombre,
            alumno.apellidoP,
            alumno.apellidoM,
            alumno.numeroControl,
            alumno.carrera,
            alumno.semestre,
            alumno.telefono,
            alumno.email
        ]);
        
        return result.insertId;
    }

    static async obtenerPorNumeroControl(numeroControl) {
        const [rows] = await pool.execute(
            'SELECT * FROM alumnos WHERE numero_control = ?',
            [numeroControl]
        );
        return rows[0];
    }

    static async obtenerTodos() {
        const [rows] = await pool.execute('SELECT * FROM alumnos ORDER BY fecha_registro DESC');
        return rows;
    }

    static async buscar(termino) {
        const query = `
            SELECT * FROM alumnos 
            WHERE nombre LIKE ? OR apellido_paterno LIKE ? 
            OR numero_control LIKE ? OR carrera LIKE ?
            ORDER BY fecha_registro DESC
        `;
        const [rows] = await pool.execute(query, [
            `%${termino}%`, `%${termino}%`, `%${termino}%`, `%${termino}%`
        ]);
        return rows;
    }

    static async obtenerPorId(id) {
        const [rows] = await pool.execute('SELECT * FROM alumnos WHERE id = ?', [id]);
        return rows[0];
    }
}

module.exports = Alumno;