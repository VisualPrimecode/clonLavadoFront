import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { VehiculosService } from '../../services/vehiculos.service'; // Asegúrate de importar el servicio
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.scss']
})
export class AdminPanelComponent implements OnInit {
  vehiculoForm!: FormGroup;
  showForm = false;

  vehiculos: any[] = [];  // Array para almacenar los vehículos

  constructor(private fb: FormBuilder, private vehiculosService: VehiculosService) {}

  ngOnInit(): void {
    // Crear formulario reactivo
    this.vehiculoForm = this.fb.group({
      tipo: ['', Validators.required],
      interior: ['', [Validators.required, Validators.min(0)]],
      interiorExterior: ['', [Validators.required, Validators.min(0)]]
     
    });

    // Cargar los vehículos desde el servicio
    this.cargarVehiculos();
  }

  cargarVehiculos(): void {
    this.vehiculosService.getVehiculos().subscribe(
      (data) => {
        this.vehiculos = data;  // Asignar la respuesta a la variable vehiculos
      },
      (error) => {
        console.error('Error al cargar los vehículos:', error);
      }
    );
  }
  toggleForm() {
    this.showForm = !this.showForm;
  }

  onSubmit(): void {
    if (this.vehiculoForm.valid) {
      const { tipo, interior, interiorExterior } = this.vehiculoForm.value;

      const nuevoVehiculo = {
        tipo,
        interior,
        'interior.exterior': interiorExterior
      };

      this.vehiculosService.crearVehiculo(nuevoVehiculo).subscribe(
        (response) => {
          console.log('Vehículo creado correctamente:', response);
          this.cargarVehiculos(); // Recargar la lista de vehículos después de crear uno nuevo
          this.vehiculoForm.reset(); // Limpiar el formulario
        },
        (error) => {
          console.error('Error al crear el vehículo:', error);
        }
      );

      this.showForm = false;
    }
  }
  eliminarVehiculo(id: string) {
    this.vehiculosService.eliminarVehiculo(id).subscribe({
      next: () => {
        console.log('Vehículo eliminado');
        this.cargarVehiculos(); // recarga la lista actualizada
      },
      error: (err) => {
        console.error('Error al eliminar el vehículo:', err);
      }
    });
  }
  
}
