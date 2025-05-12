// inicio.component.ts
import { Component, OnInit } from '@angular/core';
import { VehiculosService } from '../../services/vehiculos.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { toZonedTime } from 'date-fns-tz';
import { HttpClient } from '@angular/common/http';
import { ReservaService } from '../../services/reserva.service';
import { format, isSameDay, parseISO, addMinutes, setHours, setMinutes } from 'date-fns';
import { EdificiosService } from '../../services/edificios.service';
import { ServiciosService } from '../../services/servicios.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.scss']
})
export class InicioComponent implements OnInit {
  vehiculos: any[] = [];
  tipoSeleccionado: any = null;
  opcionSeleccionada: string | null = null;
  reservaConfirmada: boolean = false;
  patente: string = '';
  minDate: string = '';
  telefono: string = '';

  maxDate: string = '';
  departamento: string = '';
  fechaHora: string = ''; // Nueva propiedad para la fecha y hora de la reserva
  reservasExistentes: any[] = [];
  edificios: any[] = [];
  edificioSeleccionado: any = null;
  currentStep = 0;
  horaSeleccionada: string = '';  // Aquí se guardará la hora seleccionada
 // Aquí se guardará la hora seleccionada
  horariosDisponibles: string[] = [];
   servicios: any[] = [];
  servicioSeleccionado: any = null; 

  constructor(
    private http: HttpClient,
    private vehiculosService: VehiculosService,
    private edificioService: EdificiosService,
    private reservaService: ReservaService,
    private serviciosService: ServiciosService
  ) {
    
   }

  ngOnInit(): void {
    this.vehiculosService.getVehiculos().subscribe(data => {
      this.vehiculos = data;
    });
    this.serviciosService.getServicios().subscribe(data => {
      this.servicios = data; // Guardamos los servicios obtenidos
    });

      // Debes cargar los horarios disponibles con fecha y edificio seleccionados
  if (this.fechaHora && this.edificioSeleccionado) {
    this.actualizarHorariosDisponibles(this.fechaHora, this.edificioSeleccionado.id);
  }

    const hoy = new Date();
    this.minDate = hoy.toISOString().split('T')[0];

    const max = new Date();
    max.setDate(hoy.getDate() + 2);
    this.maxDate = max.toISOString().split('T')[0];

   
    
    this.cargarEdificios();
  }

  actualizarHorariosDisponibles(fechaSeleccionada: string, edificioId: string) {
    this.reservaService.obtenerHorariosDisponibles(fechaSeleccionada, edificioId)
      .subscribe(
        (response) => {
          // Asegúrate de que los horarios sean válidos para todo el día
          this.horariosDisponibles = response.disponibles;
  
          // Verifica si los horarios tienen tanto mañana como tarde, si no, avísales
          if (this.horariosDisponibles.length === 0) {
            console.log('No hay horarios disponibles para este día');
          } else {
            console.log('Horarios disponibles:', this.horariosDisponibles);
          }
        },
        (error) => {
          console.error('Error al obtener horarios disponibles', error);
          this.horariosDisponibles = []; // En caso de error, limpiar
        }
      );
  }
  
  
  

  seleccionarTipo(tipo: any) {
    this.tipoSeleccionado = tipo;
    this.opcionSeleccionada = null;
    this.patente = '';
    this.departamento = '';
  }

  cargarEdificios(): void {
    this.edificioService.getEdificios().subscribe(
      (data) => {
        this.edificios = data;
      },
      (error) => {
        console.error('Error al cargar los edificios:', error);
      }
    );
  }

  seleccionarEdificio(edificio: any): void {
    this.edificioSeleccionado = edificio;
    // Actualizar los horarios disponibles cada vez que se seleccione un edificio
    if (this.fechaHora) {
      this.actualizarHorariosDisponibles(this.fechaHora, edificio.id);
    }
  }
  seleccionarServicio(servicio: any) {
  this.servicioSeleccionado = servicio;
  console.log('Servicio seleccionado:', this.servicioSeleccionado);  // Verifica si se está actualizando correctamente
}

validarTelefono(): void {
  // Filtra cualquier cosa que no sea número
  let soloNumeros = this.telefono.replace(/\D/g, '');

  // Elimina el 569 si el usuario intenta escribirlo
  if (soloNumeros.startsWith('569')) {
    soloNumeros = soloNumeros.slice(3);
  }

  // Limita a 8 dígitos
  soloNumeros = soloNumeros.slice(0, 8);

  // Siempre formatea con +569
  this.telefono = '+569' + soloNumeros;
}

permitirSoloNumeros(event: KeyboardEvent): void {
  const charCode = event.which ? event.which : event.keyCode;
  // Permitir solo números (0-9)
  if (charCode < 48 || charCode > 57) {
    event.preventDefault();
  }
}

  

  seleccionarOpcion(opcion: string) {
    this.opcionSeleccionada = opcion;
  }

  getPrecio(): number {
    if (!this.tipoSeleccionado || !this.opcionSeleccionada) return 0;
    return this.opcionSeleccionada === 'exterior'
      ? this.tipoSeleccionado.exterior
      : this.tipoSeleccionado['interior.exterior'];
  }

  puedeMostrarResumen(): boolean {
    return this.opcionSeleccionada !== null && this.patente.trim() !== '' && this.departamento.trim() !== '' && this.fechaHora.trim() !== '' &&  this.telefono.trim() !== '';
  }

 confirmarReserva() {
  // Verifica que todos los datos necesarios estén presentes
  if (!this.puedeMostrarResumen()) {
    console.error('Faltan datos para confirmar la reserva');
    alert('Por favor, complete todos los campos para confirmar la reserva');
    return;
  }

  // Verifica que la hora seleccionada esté dentro de los horarios disponibles
  if (!this.horariosDisponibles.includes(this.horaSeleccionada)) {
    alert('La hora seleccionada no está disponible');
    return;
  }

  // Verifica que el servicio esté seleccionado
  if (!this.servicioSeleccionado) {
    alert('Por favor, seleccione un servicio');
    return;
  }

  // Aquí obtenemos la fecha seleccionada y la hora seleccionada
  const localDate = new Date(`${this.fechaHora}T${this.horaSeleccionada}:00`);
  const timeZone = 'America/Santiago';
  const zonedDate = toZonedTime(localDate, timeZone);

  // Se omite el ajuste de la zona horaria adicional
  const fechaHoraReserva = zonedDate;

  console.log('Fecha y hora ajustada a zona horaria:', fechaHoraReserva);

  const reservaData = {
    edificioId: this.edificioSeleccionado?.id || '',
    patente: this.patente.trim(),
    departamento: this.departamento.trim(),
    tipoVehiculo: this.tipoSeleccionado?.tipo || '',
    tipoLavado: this.opcionSeleccionada === 'exterior' ? 'Solo exterior' : 'Interior + exterior',
    precio: this.getPrecio(),
    telefono: this.telefono.trim(),
    fechaHora: fechaHoraReserva.toISOString(),
    servicioId: this.servicioSeleccionado?.id || '' // Asegúrate de enviar el ID del servicio
  };

  // Validar que todos los campos requeridos estén presentes
  for (const [key, value] of Object.entries(reservaData)) {
    if (!value) {
      console.error(`Campo faltante: ${key}`, reservaData);
      alert(`El campo "${key}" es obligatorio y no tiene valor.`);
      return;
    }
  }

  // Enviar la reserva
  this.reservaService.crearReserva(reservaData).subscribe({
    next: (response) => {
      console.log('Reserva confirmada', response);
      this.reservaConfirmada = true;

      // Redirigir a WhatsApp con los detalles de la reserva
      this.redirigirAWhatsapp(reservaData);
    },
    error: (error) => {
      console.error('Error al guardar la reserva', error);
      alert('La hora seleccionada no está disponible');
    }
  });
}

// Función para redirigir a WhatsApp
redirigirAWhatsapp(reserva: any) {
  const numero = '+56956835126'; // Número del administrador
  const mensaje = `Reserva confirmada\n\nDetalles de la reserva:\n\n` +
                  `- Edificio: ${this.edificioSeleccionado.nombre}, ${this.edificioSeleccionado.direccion}, ${this.edificioSeleccionado.comuna}\n` +

                  `- Patente: ${reserva.patente}\n` +
                  `- Departamento: ${reserva.departamento}\n` +
                  `- Vehículo: ${reserva.tipoVehiculo}\n` +
                  `- Tipo de lavado: ${reserva.tipoLavado}\n` +
                  `- Precio: ${reserva.precio}\n` +
                  `- Teléfono: ${reserva.telefono}\n` +
                  `- Fecha y hora: ${new Date(reserva.fechaHora).toLocaleString()}\n\n` +
                  `¡Gracias por usar nuestro servicio!`;

  // Crear el enlace de WhatsApp
  const enlace = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

  // Redirigir al enlace de WhatsApp
  window.open(enlace, '_blank');
}

  

  cerrarToast() {
    this.reservaConfirmada = false;
    this.currentStep = 0;
  }

  esNumero(valor: any): boolean {
    return !isNaN(parseFloat(valor)) && isFinite(valor);
  }

  volver() {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  siguiente() {
    if (this.puedeAvanzar()) {
      this.currentStep++;
    }
  }

  irAlInicio() {
    this.currentStep = 0;
    this.tipoSeleccionado = null;
    this.opcionSeleccionada = '';
    this.patente = '';
    this.departamento = '';
    this.fechaHora = '';
    this.telefono = ''; 
    this.horaSeleccionada = '';
    this.reservaConfirmada = false;
  }

 puedeAvanzar(): boolean {
  switch (this.currentStep) {
    case 0:
      // Sección 0: Selección de edificio
      return this.edificioSeleccionado !== null;

    case 1:
      // Sección 1: Selección de servicio
      return this.servicioSeleccionado !== null; // Cambié `tipoSeleccionado` por `servicioSeleccionado`

    case 2:
      // Sección 2: Selección de vehículo
      return this.tipoSeleccionado !== null;

    case 3:
      // Sección 3: Selección de opción de lavado
      return this.opcionSeleccionada !== null;

    case 4:
      // Sección 4: Datos de reserva (patente y departamento)
      return this.patente.trim() !== '' && this.departamento.trim() !== ''&& this.telefono.trim() !== '';

    case 5:
      // Sección 5: Fecha y hora
      return this.fechaHora.trim() !== '' && this.horaSeleccionada !== null;

    default:
      return false;
  }
}

  

  onFechaChange() {
    if (this.fechaHora && this.edificioSeleccionado) {
      this.actualizarHorariosDisponibles(this.fechaHora, this.edificioSeleccionado.id);
    }
  }
  
  
}
