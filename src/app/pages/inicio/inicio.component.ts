// inicio.component.ts
import { Component, OnInit } from '@angular/core';
import { VehiculosService } from '../../services/vehiculos.service';
// Importa el servicio
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ReservaService } from '../../services/reserva.service';
import { format, isSameDay, parseISO, addMinutes, startOfDay, setHours, setMinutes } from 'date-fns';


@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.scss']  
})
export class InicioComponent implements OnInit {
  vehiculos: any[] = [];
  tipoSeleccionado: any = null;
  opcionSeleccionada: string | null = null;
  reservaConfirmada: boolean = false; 
  patente: string = '';
  minDate: string= '';  // Hora mínima de agendamiento
  maxDate: string='';
  departamento: string = '';
  fechaHora: string = ''; // Nueva propiedad para la fecha y hora de la reserva
  reservasExistentes: any[] = [];

  // Paso actual en el flujo
  currentStep = 0;
  horaSeleccionada: string = '';  // Aquí se guardará la hora seleccionada
  horariosDisponibles: string[] = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
    '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ];


  constructor(
    private http: HttpClient,
    private vehiculosService: VehiculosService,
    
    private reservaService: ReservaService// Inyecta el servicio
  ) {}

  ngOnInit(): void {
    // Obtener los vehículos
    this.vehiculosService.getVehiculos().subscribe(data => {
      this.vehiculos = data;
    });
  
    // Obtener las reservas existentes
    this.reservaService.obtenerReservas().subscribe(data => {
      this.reservasExistentes = data;
    });
  
    // Establecer la fecha mínima (hoy)
    const hoy = new Date();
    this.minDate = hoy.toISOString().split('T')[0];
  
    // Establecer la fecha máxima (hoy + 2 días)
    const max = new Date();
    max.setDate(hoy.getDate() + 2);  // Limita a 2 días a partir de hoy
    this.maxDate = max.toISOString().split('T')[0];
  
    // Actualizar los horarios disponibles cuando se seleccione una fecha
    if (this.fechaHora) {
      this.actualizarHorariosDisponibles(this.fechaHora);
    }
    
  }
  // Este método se debe llamar cuando el usuario elija una fecha
actualizarHorariosDisponibles(fechaSeleccionada: string) {
  const fecha = new Date(fechaSeleccionada);
  const inicio = setHours(setMinutes(new Date(fecha), 0), 9); // 09:00
  const fin = setHours(setMinutes(new Date(fecha), 0), 18); // 18:00
  const intervalo = 90; // minutos

  this.reservaService.obtenerReservas().subscribe(reservas => {
    const reservasDelDia = reservas.filter((r: any) => isSameDay(new Date(r.fechaHora), fecha));
    
    const horarios: string[] = [];

    for (let hora = new Date(inicio); hora < fin; hora = addMinutes(hora, intervalo)) {
      const horaFin = addMinutes(hora, intervalo);

      // Verifica si alguna reserva ya está en este rango de tiempo
      const ocupado = reservasDelDia.some((reserva: any) => {
        const inicioReserva = new Date(reserva.fechaHora);
        const finReserva = addMinutes(inicioReserva, intervalo);
        return hora < finReserva && inicioReserva < horaFin;
      });

      if (!ocupado) {
        horarios.push(format(hora, 'HH:mm'));
      }
    }

    this.horariosDisponibles = horarios;
  });}

  seleccionarTipo(tipo: any) {
    this.tipoSeleccionado = tipo;
    this.opcionSeleccionada = null;
    this.patente = '';
    this.departamento = '';
    this.currentStep = 2; // Avanza al siguiente paso
  }

  

  seleccionarOpcion(opcion: string) {
    this.opcionSeleccionada = opcion;
    this.currentStep = 3; // Avanza al paso de formulario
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
    // Aquí ya tienes la fecha seleccionada, y la hora se va a combinar
    const fechaHoraReserva = `${this.fechaHora}T${this.horaSeleccionada}:00`; // Une fecha + hora
  
    const reservaData = {
      patente: this.patente,
      departamento: this.departamento,
      tipoVehiculo: this.tipoSeleccionado.tipo,
      tipoLavado: this.opcionSeleccionada === 'interior' ? 'Solo interior' : 'Interior + exterior',
      precio: this.getPrecio(),
      fechaHora: fechaHoraReserva, // Enviar la fecha y hora completa
    };
  
    // Enviar la reserva al backend
    this.http.post('http://localhost:5000/reservas', reservaData).subscribe({
      next: (response) => {
        console.log('Reserva confirmada', response);
        this.reservaConfirmada = true;  // Mostrar el toast de éxito
      },
      error: (error) => {
        console.error('Error al guardar la reserva', error);
      }
    });
  }
  
  
  

  cerrarToast() {
    this.reservaConfirmada = false;
    // Redirige al inicio de la página (al inicio de la ruta principal)
    this.currentStep = 0;  // Esto redirige a la página de inicio
  }

  esNumero(valor: any): boolean {
    return !isNaN(parseFloat(valor)) && isFinite(valor);
  }

  // Método 'volver' para retroceder al paso anterior
  volver() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  // Método 'siguiente' para avanzar al siguiente paso
  siguiente() {
    if (this.currentStep === 3 && this.puedeMostrarResumen()) {
      // Si el paso 3 tiene la información necesaria, avanzamos al paso 4
      this.currentStep++;
    } else if (this.currentStep < 3) {
      // Avanzar a los siguientes pasos dentro del flujo
      this.currentStep++;
    }
  }
}
