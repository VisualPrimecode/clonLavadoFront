import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiciosService } from '../../services/servicios.service';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.scss']
})
export class AdminPanelComponent implements OnInit {
  servicioForm: FormGroup;
  categorias: any[] = [];
  tiposDisponibles: string[] = [];

  constructor(
    private fb: FormBuilder,
    private serviciosService: ServiciosService
  ) {
    this.servicioForm = this.fb.group({
      categoria: ['', Validators.required],
      nombre: ['', Validators.required],
      subservicios: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.cargarCategorias();
  }

  get subservicios(): FormArray {
    return this.servicioForm.get('subservicios') as FormArray;
  }

  cargarCategorias(): void {
    this.serviciosService.getCategorias().subscribe({
      next: (data) => {
        this.categorias = data;
      },
      error: (error) => {
        console.error('Error cargando categorías:', error);
      }
    });
  }

 onCategoriaChange(event: Event): void {
  const selectElement = event.target as HTMLSelectElement;
  const categoriaId = selectElement.value;  // Utilizamos la propiedad 'value' del select
  const categoria = this.categorias.find(c => c.id === categoriaId);
  this.tiposDisponibles = categoria ? categoria.tipos : [];
  // Limpiar subservicios al cambiar categoría
  this.subservicios.clear();
}



  agregarSubservicio(): void {
    if (this.tiposDisponibles.length === 0) {
      alert('Primero seleccione una categoría');
      return;
    }

    const preciosArray = this.fb.array(
      this.tiposDisponibles.map(tipo => this.fb.group({
        tipoVehiculo: [tipo],
        precio: [0, [Validators.required, Validators.min(1)]]
      }))
    );

    const subservicioGroup = this.fb.group({
      nombre: ['', Validators.required],
      precios: preciosArray
    });

    this.subservicios.push(subservicioGroup);
  }

  eliminarSubservicio(index: number): void {
    this.subservicios.removeAt(index);
  }

  // Método para manejar el envío del formulario
  onSubmit(): void {
    if (this.servicioForm.valid) {
      const servicioData = this.servicioForm.value;
      console.log('Servicio preparado para enviar:', servicioData);

      this.serviciosService.crearServicio(servicioData).subscribe({
        next: (response) => {
          console.log('Servicio creado con éxito:', response);
          this.servicioForm.reset();
          this.subservicios.clear();
          this.tiposDisponibles = [];
        },
        error: (error) => {
          console.error('Error al crear servicio:', error);
        }
      });
    } else {
      this.servicioForm.markAllAsTouched();
    }
  }

}
