export interface Perfil {
  id: string
  email: string
  nombre_completo: string | null
  telefono: string | null
  avatar_url: string | null
  rol: 'jugador' | 'dueno' | 'admin'
  activo: boolean
  created_at: string
  updated_at: string
}

export interface Jugador {
  id: string
  perfil_id: string
  apodo: string | null
  posicion: 'arquero' | 'defensa' | 'mediocampista' | 'delantero' | null
  nivel: 'principiante' | 'intermedio' | 'avanzado' | null
  zona_preferida: string | null
  partidos_jugados: number
  goles: number
  asistencias: number
  partidos_ganados: number
  created_at: string
  updated_at: string
  perfil?: Perfil
}

export interface Dueno {
  id: string
  perfil_id: string
  dni: string | null
  ruc: string | null
  banco: string | null
  cuenta_bancaria: string | null
  verificado: boolean
  created_at: string
  updated_at: string
  perfil?: Perfil
}

export interface Sede {
  id: string
  dueno_id: string
  nombre: string
  direccion: string
  distrito: string | null
  ciudad: string | null
  departamento: string | null
  latitud: number | null
  longitud: number | null
  telefono_contacto: string | null
  activo: boolean
  created_at: string
  updated_at: string
  dueno?: Dueno
}

export interface Cancha {
  id: string
  sede_id: string
  nombre: string
  tipo_superficie: 'grass_natural' | 'grass_sintetico' | 'cemento'
  capacidad: '5v5' | '6v6' | '5v5_6v6'
  precio_hora: number
  largo_metros: number | null
  ancho_metros: number | null
  tiene_iluminacion: boolean
  tiene_vestuarios: boolean
  tiene_estacionamiento: boolean
  foto_url: string | null
  activo: boolean
  aprobado: boolean
  created_at: string
  updated_at: string
  sede?: Sede
}

export interface Partido {
  id: string
  cancha_id: string
  creador_id: string
  formato: '5v5' | '6v6'
  tipo: 'publico' | 'privado'
  fecha: string
  hora_inicio: string
  hora_fin: string
  max_jugadores: number
  jugadores_confirmados: number
  precio_por_jugador: number
  estado: 'abierto' | 'lleno' | 'en_curso' | 'finalizado' | 'cancelado'
  created_at: string
  updated_at: string
  cancha?: Cancha
}

export interface Transaccion {
  id: string
  partido_id: string
  jugador_id: string
  monto_total: number
  comision_plataforma: number
  monto_dueno: number
  metodo_pago: 'yape' | 'plin' | 'tarjeta' | 'efectivo' | 'mercadopago' | 'culqi'
  estado_pago: 'pendiente' | 'pagado' | 'reembolsado' | 'fallido'
  referencia_pago: string | null
  created_at: string
  updated_at: string
  partido?: Partido
  jugador?: Jugador
}

export interface Configuracion {
  id: string
  clave: string
  valor: string
  descripcion: string | null
  updated_at: string
}

export interface Notificacion {
  id: string
  perfil_id: string
  titulo: string
  mensaje: string
  tipo: 'invitacion' | 'confirmacion' | 'pago' | 'recordatorio' | 'sistema'
  leida: boolean
  created_at: string
}
