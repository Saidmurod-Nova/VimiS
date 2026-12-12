import type { AppDispatch, State } from '../store';
import { requests, type Operation } from '../slices/requests';

// Keep credentials in the thunk closure. Only the operation name reaches Redux.
export function runRequest<T>(key: Operation, execute: () => Promise<T>) {
  return async (dispatch: AppDispatch, getState: () => State) => {
    if (getState().requests[key]) return;
    dispatch(requests.actions.started(key));
    try {
      return await execute();
    } finally {
      dispatch(requests.actions.finished(key));
    }
  };
}
