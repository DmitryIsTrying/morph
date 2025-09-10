import { Pipe, PipeTransform } from '@angular/core';
import { BASE_API_URL } from '../../data/services/profile.service';

@Pipe({
  name: 'imageUrl',
  standalone: true,
})
export class ImageUrlPipe implements PipeTransform {
  transform(value: string | null): string | null {
    return value ? BASE_API_URL + value : null;
  }
}
