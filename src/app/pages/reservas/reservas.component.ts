import { Component, OnInit } from '@angular/core';
import { ReservaService } from '../../services/reserva.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reservas.component.html',
  styleUrls: ['./reservas.component.scss']
})
export class ReservasComponent implements OnInit {
  reservas: any[] = [];

  constructor(private reservaService: ReservaService) {}

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    this.reservaService.getReservas().subscribe({
      next: (data) => {
        console.log('Reservas cargadas:', data);
        this.reservas = data;
      },
      error: (err) => console.error('Error al cargar reservas', err)
    });
    console.log('Reservas:', this.reservas);
  }

  eliminarReserva(id: string): void {
    console.log('Intentando eliminar reserva con ID:', id);

    this.reservaService.eliminarReserva(id).subscribe({
      next: (res) => {
        console.log('Reserva eliminada con éxito:', res);
        this.cargarReservas(); // Recargar la lista tras eliminar
      },
      error: (err) => {
        console.error('Error al eliminar reserva:', err);
        alert('Error al eliminar la reserva. Ver consola para más detalles.');
      }
    });
  }
}
