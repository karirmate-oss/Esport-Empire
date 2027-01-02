package id.esportsempire.game;

import com.android.billingclient.api.*;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.rewarded.*;
import com.google.android.ump.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Actual provider APIs only. No local grants. The server verifies every checkout and ad reward. */
final class StoreBridge {
    private final MainActivity activity;
    private BillingClient billing;
    private final Map<String, ProductDetails> details = new HashMap<>();
    private boolean connecting, disposed, adBusy;
    private List<String> products = new ArrayList<>();

    StoreBridge(MainActivity a) { activity=a; }
    boolean available() { return BuildConfig.PLAY_RELEASE && !disposed; }
    private void send(JSONObject o) { if (!disposed) activity.storeEvent(o.toString()); }
    private void status(String text) {
        try { send(new JSONObject().put("type","status").put("message",text)); } catch(Exception ignored) {}
    }
    private boolean validSku(String sku) {
        return sku!=null && sku.matches("ee_(arsip|sorot|dinding|kustom|iklan|moba|royale|recall_[1-6]|(premium|elite)_(arsip|sorot|dinding)|cash_(25|100|500))");
    }
    void init(String json) {
        if(!available()) return;
        try {
            JSONArray a = new JSONArray(json); List<String> p=new ArrayList<>();
            for(int i=0;i<a.length();i++){String s=a.getString(i);if(validSku(s)&&!p.contains(s))p.add(s);}
            products=p;
        }catch(Exception e){ status("Katalog tidak valid."); return; }
        if(billing==null)billing=BillingClient.newBuilder(activity)
                .setListener((r,p)->handlePurchases(r,p))
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection().build();
        if(billing.isReady()){query();restore();return;}
        if(connecting)return;connecting=true;
        billing.startConnection(new BillingClientStateListener(){
            @Override public void onBillingSetupFinished(BillingResult r){connecting=false;if(r.getResponseCode()==BillingClient.BillingResponseCode.OK){query();restore();}else status("Google Play Billing belum tersedia.");}
            @Override public void onBillingServiceDisconnected(){connecting=false;status("Google Play terputus. Coba lagi.");}
        });
    }
    private void query(){
        List<QueryProductDetailsParams.Product> request=new ArrayList<>();
        for(String id:products)request.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        if(request.isEmpty())return;
        billing.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(request).build(),(r,result)->activity.runOnUiThread(()->{
            details.clear();JSONObject prices=new JSONObject();
            if(r.getResponseCode()==BillingClient.BillingResponseCode.OK){
                for(ProductDetails d:result.getProductDetailsList()){
                    ProductDetails.OneTimePurchaseOfferDetails offer=d.getOneTimePurchaseOfferDetails();
                    if(offer==null||!validSku(d.getProductId()))continue;
                    details.put(d.getProductId(),d);
                    try{prices.put(d.getProductId(),offer.getFormattedPrice());}catch(Exception ignored){}
                }
            }
            try{send(new JSONObject().put("type","prices").put("prices",prices));}catch(Exception ignored){}
        }));
    }
    void buy(String sku,String binding){
        if(!available()||!validSku(sku)||binding==null||!binding.matches("[a-f0-9]{64}")||billing==null||!billing.isReady()) {status("Pembelian belum tersedia.");return;}
        ProductDetails d=details.get(sku);
        if(d==null||d.getOneTimePurchaseOfferDetails()==null){status("Produk belum tersedia.");return;}
        BillingFlowParams.ProductDetailsParams.Builder p=BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
        String offer=d.getOneTimePurchaseOfferDetails().getOfferToken();if(offer!=null&&!offer.isEmpty())p.setOfferToken(offer);
        BillingResult r=billing.launchBillingFlow(activity,BillingFlowParams.newBuilder().setProductDetailsParamsList(java.util.Collections.singletonList(p.build())).setObfuscatedAccountId(binding).build());
        if(r.getResponseCode()!=BillingClient.BillingResponseCode.OK)status("Google Play tidak dapat memulai pembelian.");
    }
    void restore(){
        if(!available()||billing==null||!billing.isReady())return;
        billing.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),this::handlePurchases);
    }
    void resume(){restore();}
    void privacy(){if(available())UserMessagingPlatform.showPrivacyOptionsForm(activity,error->{if(error!=null)status("Pengaturan privasi iklan belum tersedia.");});}
    private void handlePurchases(BillingResult r,List<Purchase> purchases){
        if(r.getResponseCode()==BillingClient.BillingResponseCode.USER_CANCELED){status("Pembelian dibatalkan.");return;}
        if(r.getResponseCode()!=BillingClient.BillingResponseCode.OK||purchases==null){status("Belum dapat memulihkan pembelian.");return;}
        for(Purchase p:purchases){
            if(p.getPurchaseState()==Purchase.PurchaseState.PENDING){status("Pembayaran masih tertunda.");continue;}
            if(p.getPurchaseState()!=Purchase.PurchaseState.PURCHASED)continue;
            for(String sku:p.getProducts())if(validSku(sku))try{
                send(new JSONObject().put("type","receipt").put("sku",sku).put("token",p.getPurchaseToken()));
            }catch(Exception ignored){}
        }
    }
    void ad(String nonce){
        if(!available()||adBusy||nonce==null||!nonce.matches("[a-f0-9]{48}"))return;
        adBusy=true;
        ConsentInformation consent=UserMessagingPlatform.getConsentInformation(activity);
        consent.requestConsentInfoUpdate(activity,new ConsentRequestParameters.Builder().build(),
                ()->UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity,error->{if(consent.canRequestAds())loadAd(nonce);else {adBusy=false;status("Izin iklan belum diberikan.");}}),
                error->{if(consent.canRequestAds())loadAd(nonce);else{adBusy=false;status("Iklan belum tersedia.");}});
    }
    private void loadAd(String nonce){
        MobileAds.initialize(activity,ignored->activity.runOnUiThread(()->{
            RewardedAd.load(activity,BuildConfig.ADMOB_REWARDED_UNIT,new AdRequest.Builder().build(),new RewardedAdLoadCallback(){
                @Override public void onAdFailedToLoad(LoadAdError e){adBusy=false;status("Belum ada iklan. Coba nanti.");}
                @Override public void onAdLoaded(RewardedAd ad){
                    ad.setServerSideVerificationOptions(new ServerSideVerificationOptions.Builder().setCustomData(nonce).build());
                    ad.setFullScreenContentCallback(new FullScreenContentCallback(){
                        @Override public void onAdDismissedFullScreenContent(){adBusy=false;}
                        @Override public void onAdFailedToShowFullScreenContent(AdError e){adBusy=false;status("Iklan gagal dibuka.");}
                    });
                    // This callback only asks the game to poll. Credits depend on signed server SSV, not this callback.
                    ad.show(activity,reward->{try{send(new JSONObject().put("type","ad"));}catch(Exception ignored2){}});
                }
            });
        }));
    }
    void close(){ disposed=true;if(billing!=null)billing.endConnection();billing=null;details.clear(); }
}
