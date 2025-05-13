import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EdificiosService } from '../../services/edificios.service';


@Component({
  selector: 'app-edificios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,FormsModule,ReactiveFormsModule],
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

  // Datos del formulario de horarios
horarioData = {
  idEdificio: '',
  fecha: '',
  estado: '',
  horariosDisponibles: [] as { hora: string; disponible: boolean }[]
};

agregarHorario() {
  this.horarioData.horariosDisponibles.push({ hora: '', disponible: false });
}

eliminarHorario(index: number) {
  this.horarioData.horariosDisponibles.splice(index, 1);
}

guardarHorario() {
  if (!this.horarioData.idEdificio || !this.horarioData.fecha || this.horarioData.horariosDisponibles.length === 0) {
    alert('Faltan datos');
    return;
  }

  console.log('enviando datos al backend:',this.horarioData)

  this.edificiosService.crearOActualizarHorario(
    this.horarioData.idEdificio,
    {
      fecha: this.horarioData.fecha,
      horariosDisponibles: this.horarioData.horariosDisponibles,
      estado: this.horarioData.estado
    }
  ).subscribe({
    next: () => {
      alert('Horario guardado correctamente');
      this.horarioData = {
        idEdificio: '',
        fecha: '',
        estado: '',
        horariosDisponibles: []
      };
    },
    error: (err) => {
      console.error('Error al guardar horario', err);
    }
  });
}
//CONSULTAS DE HORARIOS

horarioConsultados: any = null;

horariosConsultados: any[] = [];

consultarHorarios() {
  if (!this.horarioData.idEdificio) {
    alert('Selecciona un edificio para consultar');
    return;
  }

  this.edificiosService.getTodosLosHorarios(this.horarioData.idEdificio).subscribe({
    next: (data) => {
      this.horariosConsultados = data;
    },
    error: (err) => {
      this.horariosConsultados = [];
      alert('No hay horarios para este edificio');
      console.error('Error al obtener horarios', err);
    }
  });
}

editarHorarioExistente(horario: any) {
  this.horarioData.fecha = horario.fecha;
  this.horarioData.estado = horario.estado;
  this.horarioData.horariosDisponibles = [...horario.horariosDisponibles];
}

eliminarHorarioPorFecha (fecha: string) {
  if (!this.horarioData.idEdificio) {
    alert('Selecciona un edificio primero');
    return;
  }
  if(!confirm('¿Eliminar todos los horarios para el día ${fecha}?')) return;

  this.edificiosService.eliminarHorarioPorFecha(this.horarioData.idEdificio, fecha).subscribe({
    next: () => {
      alert('Horario eliminado correctamente ');
      this.consultarHorarios();
    },
    error: (err) => {
      console.error('Error al eliminar horario', err);
    }
  });
}

  


}
