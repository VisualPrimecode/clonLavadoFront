import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EdificiosService } from '../../services/edificios.service';

@Component({
  selector: 'app-edificios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './edificios.component.html',
  styleUrls: ['./edificios.component.scss']
})
export class EdificiosComponent {
  edificioForm!: FormGroup;
  showForm = false;
  edificios: any[] = [];
  editandoId: string | null = null;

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
      next: (data) => this.edificios = data,
      error: (err) => console.error('Error al cargar edificios', err)
    });
  }

  onSubmit(): void {
    if (this.edificioForm.invalid) return;

    const edificio = this.edificioForm.value;

    if (this.editandoId) {
      this.edificiosService.actualizarEdificio(this.editandoId, edificio).subscribe({
        next: () => {
          this.cargarEdificios();
          this.resetFormulario();
          alert('Edificio actualizado correctamente');
        },
        error: (err) => console.error('Error al actualizar edificio', err)
      });
    } else {
      this.edificiosService.crearEdificio(edificio).subscribe({
        next: () => {
          this.cargarEdificios();
          this.resetFormulario();
          alert('Edificio creado correctamente');
        },
        error: (err) => console.error('Error al crear edificio', err)
      });
    }
  }

  eliminarEdificio(id: string): void {
    if (!confirm('¿Seguro que deseas eliminar este edificio?')) return;

    this.edificiosService.eliminarEdificio(id).subscribe({
      next: () => this.cargarEdificios(),
      error: (err) => console.error('Error al eliminar edificio', err)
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

    console.log('Enviando datos al backend:', this.horarioData);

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
        this.resetHorarioData();
      },
      error: (err) => console.error('Error al guardar horario', err)
    });
  }

  horariosConsultados: any[] = [];

  consultarHorarios() {
  if (!this.horarioData.idEdificio) {
    alert('Selecciona un edificio para consultar');
    return;
  }

  this.edificiosService.getTodosLosHorarios(this.horarioData.idEdificio).subscribe({
    next: (data) => {
  console.log('Respuesta horarios:', data);

  const normalizar = (fecha: string) => fecha?.split('T')[0];

  let todosLosHorarios: {
    fecha: string;
    estado: string;
    horariosDisponibles: { hora: string; disponible: boolean }[];
  }[] = [];

  if (Array.isArray(data)) {
    todosLosHorarios = data.map(item => ({
      fecha: item.fecha || '',
      estado: item.estado || '',
      horariosDisponibles: item.horariosDisponibles || []
    }));
  } else if (data.$) {
    todosLosHorarios = [{
      fecha: data.$.fecha || '',
      estado: data.$.estado || '',
      horariosDisponibles: data.$.horariosDisponibles || []
    }];
  }

  if (this.horarioData.fecha) {
    this.horariosConsultados = todosLosHorarios.filter(h =>
      normalizar(h.fecha) === normalizar(this.horarioData.fecha)
    );
  } else {
    this.horariosConsultados = todosLosHorarios;
  }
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

  eliminarHorarioPorFecha(fecha: string) {
    if (!this.horarioData.idEdificio) {
      alert('Selecciona un edificio primero');
      return;
    }
    if (!confirm(`¿Eliminar todos los horarios para el día ${fecha}?`)) return;

    this.edificiosService.eliminarHorarioPorFecha(this.horarioData.idEdificio, fecha).subscribe({
      next: () => {
        alert('Horario eliminado correctamente');
        this.consultarHorarios();
      },
      error: (err) => console.error('Error al eliminar horario', err)
    });
  }

  editarEdificio(edificio: any): void {
    this.editandoId = edificio.id;
    this.showForm = true;
    this.edificioForm.patchValue({
      nombre: edificio.nombre,
      direccion: edificio.direccion,
      comuna: edificio.comuna
    });
  }

  cancelarFormulario(): void {
    this.resetFormulario();
  }

  private resetFormulario(): void {
    this.showForm = false;
    this.edificioForm.reset();
    this.editandoId = null;
  }

  private resetHorarioData(): void {
    this.horarioData = {
      idEdificio: '',
      fecha: '',
      estado: '',
      horariosDisponibles: []
    };
  }
}
