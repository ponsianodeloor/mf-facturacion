import { TestBed } from '@angular/core/testing';

import { EnviromentServiceService } from './enviroment-service.service';

describe('EnviromentServiceService', () => {
  let service: EnviromentServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EnviromentServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
