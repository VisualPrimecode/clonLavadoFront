import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ServiciosService } from '../../services/servicios.service';
import { EdificiosService } from '../../services/edificios.service';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.scss']
})
export class InicioComponent implements OnInit {
  
  edificios: any[] = [];
  servicios: any[] = [];
  servicioSeleccionado: any = null;
  tiposVehiculoUnicos: string[] = [];
  tipoVehiculoSeleccionado: string | null = null;
  subserviciosFiltrados: any[] = [];
 currentSection = 1;
  horariosDisponibles: any[] = [];
  cargandoHorarios: boolean = false;
  mensaje: string = '';
    seleccionadoEdificioId: string | null = null;

  reserva: any = {
    edificioId: '',
    servicioId: '',
    tipoVehiculo: '',
    subservicioId: '',
    patente: '',
    departamento: '',
    fecha: '',
    hora: ''
  };

  // private baseUrl = 'http://localhost:5000/reservas'; Corregido aquí
  private baseUrl = 'https://lavado-backend.onrender.com/reservas'; // Corregido aquí

  constructor(
    private edificiosService: EdificiosService,
    private serviciosService: ServiciosService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.obtenerEdificios();
    this.limpiarFormulario();
    this.obtenerServicios();
  }

  obtenerServicios(): void {
    this.serviciosService.obtenerServicios().subscribe(
      (data) => this.servicios = data,
      (error) => {
        console.error('Error al obtener servicios', error);
        this.mensaje = 'Error al cargar servicios';
      }
    );
  }

  obtenerEdificios(): void {
    this.edificiosService.getEdificios().subscribe(
      (data) => {
        if (Array.isArray(data)) {
          this.edificios = data;
        } else {
          this.edificios = [];
        }
      },
      (error) => {
        console.error('Error al obtener edificios:', error);
        this.mensaje = 'Error al cargar edificios';
        this.edificios = [];
      }
    );
  }

  onEdificioSeleccionado(edificioId: string): void {
  this.seleccionadoEdificioId = edificioId;
  this.reserva.edificioId = edificioId;
  this.obtenerHorariosDisponibles();
}


  seleccionarFecha(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input?.value) {
      this.reserva.fecha = input.value;
      this.obtenerHorariosDisponibles();
    }
  }

  obtenerHorariosDisponibles(): void {
    if (this.reserva.edificioId && this.reserva.fecha) {
      this.cargandoHorarios = true;
      this.edificiosService.getHorariosPorFecha(this.reserva.edificioId, this.reserva.fecha).subscribe(
        (response) => {
          this.horariosDisponibles = response.horariosDisponibles?.filter((h: any) => h.disponible) || [];
          this.cargandoHorarios = false;
        },
        (error) => {
          console.error('Error al obtener horarios', error);
          this.horariosDisponibles = [];
          this.cargandoHorarios = false;
        }
      );
    } else {
      this.horariosDisponibles = [];
    }
  }

  seleccionarHorario(hora: string): void {
    this.reserva.hora = hora;
  }

  seleccionarServicio(servicio: any): void {
    this.servicioSeleccionado = servicio;
    this.reserva.servicioId = servicio.id;
    this.filtrarTiposVehiculo();
  }
  nextSection() {
  if (this.validarSeccion(this.currentSection)) {
    this.currentSection++;
  } else {
    this.mensaje = 'Por favor, complete los campos requeridos antes de continuar.';
  }
}

validarSeccion(seccion: number): boolean {
  switch (seccion) {
    case 1:
      return !!this.reserva.edificioId;
    case 2:
      return !!this.reserva.servicioId;
    case 3:
      return !!this.reserva.tipoVehiculo;
   case 4:
      return !!this.reserva.subservicioId;
    case 5:
      return this.reserva.patente.trim() !== '' && this.reserva.departamento.trim() !== '';
    case 6:
      return !!this.reserva.fecha && !!this.reserva.hora;
    default:
      return true;
  }
}



  filtrarTiposVehiculo(): void {
    const tiposSet = new Set<string>();
    this.servicioSeleccionado.subservicios.forEach((sub: any) => {
      sub.precios.forEach((precio: any) => tiposSet.add(precio.tipoVehiculo));
    });
    this.tiposVehiculoUnicos = Array.from(tiposSet);
    this.tipoVehiculoSeleccionado = null;
    this.subserviciosFiltrados = [];
  }

  seleccionarTipoVehiculo(tipo: string): void {
    this.tipoVehiculoSeleccionado = tipo;
    this.reserva.tipoVehiculo = tipo;
    this.filtrarSubserviciosPorTipoVehiculo();
  }

  filtrarSubserviciosPorTipoVehiculo(): void {
    this.subserviciosFiltrados = this.servicioSeleccionado.subservicios.flatMap((sub: any) =>
      sub.precios
        .filter((precio: any) => precio.tipoVehiculo === this.tipoVehiculoSeleccionado)
        .map((precio: any) => ({
          subservicioId: sub.id,
          subservicioNombre: sub.nombre,
          precio: precio.precio
        }))
    );
  }

  seleccionarSubservicio(subservicio: any): void {
    this.reserva.subservicioId = subservicio.subservicioId;
    this.reserva.subservicioNombre = subservicio.subservicioNombre;
    this.reserva.precio = subservicio.precio;
  }
hacerReserva(): void {
  console.log('entro en hacerReserva');
  this.mensaje = '';

  if (!this.validarReserva()) {
    this.mensaje = 'Por favor, complete todos los campos';
    return;
  }

  const fechaHoraISO = `${this.reserva.fecha}T${this.reserva.hora}:00`;

  const data = {
    edificioId: this.reserva.edificioId,
    servicioId: this.reserva.servicioId,
    tipoVehiculo: this.reserva.tipoVehiculo,
    subservicioId: this.reserva.subservicioId,
    patente: this.reserva.patente,
    departamento: this.reserva.departamento,
    fechaHora: fechaHoraISO
  };

  this.http.post<any>(this.baseUrl, data).subscribe(
    (response) => {
      this.mensaje = '¡Gracias por tu solicitud!Tu pedido ha sido ingresado y será procesado pronto';
      console.log('Reserva exitosa:', response);

      // Redirigir a WhatsApp
      const mensajeWhatsapp = this.generarMensajeWhatsapp();

// Abrir WhatsApp con el mensaje prellenado
      const numeroWhatsapp = '56956835126';

const userAgent = navigator.userAgent || navigator.vendor;

// 1. Detectar si es móvil
const esMovil = /android|iphone|ipad|ipod|windows phone/i.test(userAgent);

// 2. Construir la URL adecuada
let url: string;

if (esMovil) {
  // En móviles, usamos api.whatsapp.com (esto abre la app directamente)
  url = `https://api.whatsapp.com/send?phone=${numeroWhatsapp}&text=${encodeURIComponent(mensajeWhatsapp)}`;
} else {
  // En escritorio, usamos WhatsApp Web (mejor compatibilidad)
  url = `https://web.whatsapp.com/send?phone=${numeroWhatsapp}&text=${encodeURIComponent(mensajeWhatsapp)}`;
}

// Abrir WhatsApp con el mensaje prellenado
window.open(url, '_blank');

      this.limpiarFormulario();
    },
    (error) => {
      this.mensaje = error.error?.message || 'Error al hacer la reserva';
      console.error('Error en reserva:', error);
    }
  );
}

generarMensajeWhatsapp(): string {
  const resumen = this.getResumen();
  console.log('📤 Resumen para WhatsApppppp:', resumen); 
  return `Hola, deseo confirmar mi reserva:\n` +
         `- Edificio: ${resumen.edificioNombre}\n` +
         `- Servicio: ${resumen.servicioNombre}\n` +
         `- Subservicio: ${resumen.subservicioNombre}\n` +
         `- Tipo: ${resumen.tipoVehiculo}\n` +
         `- Patente: ${resumen.patente}\n` +
         `- Departamento: ${resumen.departamento}\n` +
         `- Fecha: ${resumen.fecha}\n` +
         `- Hora: ${resumen.hora}\n` +
         `- Precio: $${resumen.precio}`;
  console.log('📤 Resumen para WhatsApppppp:', resumen); 
  return `Hola, deseo confirmar mi reserva:\n` +
         `- Edificio: ${resumen.edificioNombre}\n` +
         `- Servicio: ${resumen.servicioNombre}\n` +
         `- Subservicio: ${resumen.subservicioNombre}\n` +
         `- Tipo: ${resumen.tipoVehiculo}\n` +
         `- Patente: ${resumen.patente}\n` +
         `- Departamento: ${resumen.departamento}\n` +
         `- Fecha: ${resumen.fecha}\n` +
         `- Hora: ${resumen.hora}\n` +
         `- Precio: $${resumen.precio}`;
}

  validarReserva(): boolean {
  const { edificioId, servicioId, tipoVehiculo, subservicioId, patente, departamento, fecha, hora } = this.reserva;
  return !!(edificioId && servicioId && tipoVehiculo && subservicioId && patente && departamento && fecha && hora);
}
 


  limpiarFormulario(): void {
    this.reserva = {
      edificioId: '',
      servicioId: '',
      tipoVehiculo: '',
      subservicioId: '',
      patente: '',
      departamento: '',
      fecha: '',
      hora: ''
    };
    this.servicioSeleccionado = null;
    this.tipoVehiculoSeleccionado = null;
    this.tiposVehiculoUnicos = [];
    this.subserviciosFiltrados = [];
    this.horariosDisponibles = [];
    this.mensaje = '';
    this.seleccionadoEdificioId = null;
  }

    getResumen(): any {
      console.log('Resumen de reserva:', this.reserva);
    return {
      edificioNombre: this.edificios.find(e => e.id === this.reserva.edificioId)?.nombre || '',
      servicioNombre: this.servicios.find(s => s.id === this.reserva.servicioId)?.nombre || '',
      subservicioNombre: this.reserva.subservicioNombre || '',
      tipoVehiculo: this.reserva.tipoVehiculo || '',
      patente: this.reserva.patente || '',
      departamento: this.reserva.departamento || '',
      fecha: this.reserva.fecha || '',
      hora: this.reserva.hora || '',
      precio: this.reserva.precio || ''
    };
  }
  volverSection() {
    if (this.currentSection > 1) {
      this.currentSection--;
    }
  }

  cerrar() {
    this.currentSection = 1;
    this.limpiarFormulario();
  }

  cerrarYVolverInicio() {
    this.mensaje = '';
    this.currentSection = 1;
    this.limpiarFormulario(); // asegúrate de importar Router en el constructor
  }
}

