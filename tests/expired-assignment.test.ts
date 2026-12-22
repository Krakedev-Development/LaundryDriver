import { driverOrdersService } from '../src/services/orders/driverOrdersService';
import { apiClient, ApiError } from '../src/services/api/apiClient';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('una lista antigua no repone un servicio cuyo detalle ya rechaza el servidor', async () => {
  const get = apiClient.get;
  const detail = driverOrdersService.getOrder;
  try {
    apiClient.get = (async () => [{ id: '11111111-1111-4111-8111-111111111111', status: 'PICKUP_ASSIGNED' }]) as typeof apiClient.get;
    for (const code of [403, 404]) {
      driverOrdersService.getOrder = async () => { throw new ApiError('Asignación retirada', code); };
      assert.deepEqual(await driverOrdersService.getAssignedOrders(undefined, 'test-token'), []);
    }
  } finally { apiClient.get = get; driverOrdersService.getOrder = detail; }
});
