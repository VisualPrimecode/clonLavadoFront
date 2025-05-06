import { Component, OnInit } from '@angular/core';
import { VehiculosService } from '../../services/vehiculos.service';
import { ReservaService } from '../../services/reserva.service'; // Importa el servicio
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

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
  departamento: string = '';
  
  // Paso actual en el flujo
  currentStep = 0;


  constructor(
    private http: HttpClient,
    private vehiculosService: VehiculosService,
    private reservaService: ReservaService // Inyecta el servicio
  ) {}

  ngOnInit(): void {
    this.vehiculosService.getVehiculos().subscribe(data => {
      this.vehiculos = data;
    });
  }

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
    return this.opcionSeleccionada !== null && this.patente.trim() !== '' && this.departamento.trim() !== '';
  }

  // Método confirmarReserva()
  confirmarReserva() {
    const reservaData = {
      patente: this.patente,
      departamento: this.departamento,
      tipoVehiculo: this.tipoSeleccionado.tipo,
      tipoLavado: this.opcionSeleccionada === 'interior' ? 'Solo interior' : 'Interior + exterior',
      precio: this.getPrecio()
    };

    this.http.post('http://localhost:5000/reservas', reservaData).subscribe({
      next: (response) => {
        console.log('Reserva confirmada', response);
        this.reservaConfirmada = true;

        // Cerrar el toast automáticamente después de 5 segundos
        setTimeout(() => {
          this.cerrarToast();
        }, 5000);

        // Restablecer los valores
        this.patente = '';
        this.departamento = '';
        this.tipoSeleccionado = null;
        this.opcionSeleccionada = null;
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
