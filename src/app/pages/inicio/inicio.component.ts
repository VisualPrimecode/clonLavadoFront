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

  constructor(
    private http: HttpClient,
    private vehiculosService: VehiculosService,
    private edificioService: EdificiosService,
    private reservaService: ReservaService
  ) {
    
   }

  ngOnInit(): void {
    this.vehiculosService.getVehiculos().subscribe(data => {
      this.vehiculos = data;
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
  

  seleccionarOpcion(opcion: string) {
    this.opcionSeleccionada = opcion;
  }

  getPrecio(): number {
    if (!this.tipoSeleccionado || !this.opcionSeleccionada) return 0;
    return this.opcionSeleccionada === 'interior'
      ? this.tipoSeleccionado.interior
      : this.tipoSeleccionado['interior.exterior'];
  }

  puedeMostrarResumen(): boolean {
    return this.opcionSeleccionada !== null && this.patente.trim() !== '' && this.departamento.trim() !== '' && this.fechaHora.trim() !== '';
  }

  confirmarReserva() {
    if (!this.puedeMostrarResumen()) {
      console.error('Faltan datos para confirmar la reserva');
      return;
    }
  
    // Verifica que la hora seleccionada esté dentro de los horarios disponibles
    if (!this.horariosDisponibles.includes(this.horaSeleccionada)) {
      alert('La hora seleccionada no está disponible');
      return;
    }
  
    // Aquí obtenemos la fecha seleccionada y la hora seleccionada
    const localDate = new Date(`${this.fechaHora}T${this.horaSeleccionada}:00`);
    const timeZone = 'America/Santiago';
    const zonedDate = toZonedTime(localDate, timeZone);
  
    const fechaHoraReserva = new Date(zonedDate.getTime() - zonedDate.getTimezoneOffset() * 60000);
  
    console.log('Fecha y hora ajustada a zona horaria:', fechaHoraReserva);
  
    const reservaData = {
      edificioId: this.edificioSeleccionado?.id || '',
      patente: this.patente.trim(),
      departamento: this.departamento.trim(),
      tipoVehiculo: this.tipoSeleccionado?.tipo || '',
      tipoLavado: this.opcionSeleccionada === 'interior' ? 'Solo interior' : 'Interior + exterior',
      precio: this.getPrecio(),
      fechaHora: fechaHoraReserva.toISOString()
    };
  
    // Validar que todos los campos requeridos estén presentes
    for (const [key, value] of Object.entries(reservaData)) {
      if (!value) {
        console.error(`Campo faltante: ${key}`, reservaData);
        alert(`El campo "${key}" es obligatorio y no tiene valor.`);
        return;
      }
    }
  
    this.reservaService.crearReserva(reservaData).subscribe({
      next: (response) => {
        console.log('Reserva confirmada', response);
        this.reservaConfirmada = true;
      },
      error: (error) => {
        console.error('Error al guardar la reserva', error);
        alert('Hubo un problema al guardar la reserva. Inténtalo nuevamente.');
      }
    });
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
    this.horaSeleccionada = '';
    this.reservaConfirmada = false;
  }

  puedeAvanzar(): boolean {
    switch (this.currentStep) {
      case 0:
        return this.edificioSeleccionado !== null;
      case 1:
        return this.tipoSeleccionado !== null;
      case 2:
        return this.opcionSeleccionada !== null;
      case 3:
        return this.patente.trim() !== '' &&
          this.departamento.trim() !== '';
      case 4:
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
