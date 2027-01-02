package id.esportsempire.game;

// The default APK/AAB has no payment or advertising SDK, and cannot grant purchases.
final class StoreBridge {
    StoreBridge(MainActivity a) {}
    boolean available() { return false; }
    void init(String products) {}
    void buy(String sku, String binding) {}
    void restore() {}
    void ad(String nonce) {}
    void privacy() {}
    void resume() {}
    void close() {}
}
