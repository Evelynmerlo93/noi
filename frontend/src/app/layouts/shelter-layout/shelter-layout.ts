import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shelter-layout',
  imports: [RouterOutlet],
  templateUrl: './shelter-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './shelter-layout.scss',
})
export class ShelterLayout {}
