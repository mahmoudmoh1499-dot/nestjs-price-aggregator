import { Test, TestingModule } from '@nestjs/testing';
import { MockProvidersService } from './mock-providers.service';

describe('MockProvidersService', () => {
  let service: MockProvidersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MockProvidersService],
    }).compile();

    service = module.get<MockProvidersService>(MockProvidersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
