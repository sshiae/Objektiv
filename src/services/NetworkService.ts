import NetInfo from "@react-native-community/netinfo";

export interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string | null;
}

class NetworkService {
  private static listeners: ((state: NetworkState) => void)[] = [];
  private static currentState: NetworkState = {
    isConnected: false,
    isInternetReachable: null,
    type: null,
  };

  static init(): void {
    NetInfo.addEventListener((state) => {
      const networkState: NetworkState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
      };

      this.currentState = networkState;

      this.listeners.forEach((listener) => {
        try {
          listener(networkState);
        } catch (error) {
          console.error("NetworkService listener error:", error);
        }
      });
    });
  }

  static getCurrentState(): NetworkState {
    return this.currentState;
  }

  static isOnline(): boolean {
    return (
      this.currentState.isConnected &&
      (this.currentState.isInternetReachable === true ||
        this.currentState.isInternetReachable === null)
    );
  }

  static addListener(listener: (state: NetworkState) => void): () => void {
    this.listeners.push(listener);

    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  static async checkConnection(): Promise<NetworkState> {
    try {
      const state = await NetInfo.fetch();
      const networkState: NetworkState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
      };

      this.currentState = networkState;
      return networkState;
    } catch (error) {
      console.error("NetworkService.checkConnection error:", error);
      return this.currentState;
    }
  }
}

export default NetworkService;
