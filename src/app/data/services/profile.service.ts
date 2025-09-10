import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Profile } from '../interfaces/profile.interface';

export const BASE_API_URL = 'https://icherniakov.ru/yt-course/';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  httpClient = inject(HttpClient);

  getAccounts() {
    return this.httpClient.get<Profile[]>(
      `${BASE_API_URL}account/test_accounts`
    );
  }

  getMe() {
    return this.httpClient.get<Profile>(`${BASE_API_URL}account/me`);
  }
}
