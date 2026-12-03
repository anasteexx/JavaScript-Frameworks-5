import {
  Component,
  ChangeDetectionStrategy
} from '@angular/core';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Home {
  readonly categories = [
    {
      number: '01',
      name: 'Догляд за обличчям',
      description: 'Твій щоденний ритуал сяйва та зволоження.',
      icon: '✧'
    },
    {
      number: '02',
      name: 'Декоративна косметика',
      description: 'Підкреслюй свою природну красу.',
      icon: '♡'
    },
    {
      number: '03',
      name: 'Догляд за тілом',
      description: 'Маленькі моменти турботи про себе.',
      icon: '❋'
    },
    {
      number: '04',
      name: 'Догляд за волоссям',
      description: 'М’якість, блиск та відчуття доглянутості.',
      icon: '✿'
    }
  ];
}