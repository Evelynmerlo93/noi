import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet],
  templateUrl: './public-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './public-layout.scss',
})
export class PublicLayout {}
