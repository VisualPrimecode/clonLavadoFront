import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EdificiosService } from '../../services/edificios.service';

@Component({
  selector: 'app-edificios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edificios.component.html',
  styleUrl: './edificios.component.scss'
})
export class EdificiosComponent {
   edificioForm!: FormGroup;
  showForm = false;
  edificios: any[] = [];

  constructor(private fb: FormBuilder, private edificiosService: EdificiosService) {}

  ngOnInit(): void {
    this.edificioForm = this.fb.group({
      nombre: ['', Validators.required],
      direccion: ['', Validators.required],
      comuna: ['', Validators.required]
    });

    this.cargarEdificios();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
  }

  cargarEdificios(): void {
    this.edificiosService.getEdificios().subscribe({
      next: (data) => {
        this.edificios = data;
      },
      error: (err) => {
        console.error('Error al cargar edificios', err);
      }
    });
  }

  onSubmit(): void {
    if (this.edificioForm.valid) {
      const nuevoEdificio = this.edificioForm.value;

      this.edificiosService.crearEdificio(nuevoEdificio).subscribe({
        next: () => {
          this.cargarEdificios();
          this.edificioForm.reset();
          this.showForm = false;
        },
        error: (err) => {
          console.error('Error al crear edificio', err);
        }
      });
    }
  }

  eliminarEdificio(id: string): void {
    this.edificiosService.eliminarEdificio(id).subscribe({
      next: () => {
        this.cargarEdificios();
      },
      error: (err) => {
        console.error('Error al eliminar edificio', err);
      }
    });
  }


}
