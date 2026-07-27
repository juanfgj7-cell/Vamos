const mapFactory = require('../../src/infrastructure/maps/map-provider.factory');
const OpenStreetMapProvider = require('../../src/infrastructure/maps/providers/openstreetmap.provider');

describe('map-provider.factory', () => {
  afterEach(() => mapFactory.reset());

  it('usa OpenStreetMap por defecto', () => {
    delete process.env.MAP_PROVIDER;
    mapFactory.reset();
    expect(mapFactory.get()).toBeInstanceOf(OpenStreetMapProvider);
  });

  it('cachea la instancia (singleton) entre llamadas', () => {
    mapFactory.reset();
    expect(mapFactory.get()).toBe(mapFactory.get());
  });

  it('permite inyectar un proveedor alternativo para tests', () => {
    const fake = { nombre: 'Fake' };
    mapFactory.set(fake);
    expect(mapFactory.get()).toBe(fake);
  });
});
