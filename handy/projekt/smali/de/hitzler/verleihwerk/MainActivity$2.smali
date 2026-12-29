.class Lde/hitzler/verleihwerk/MainActivity$2;
.super Landroid/webkit/WebViewClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lde/hitzler/verleihwerk/MainActivity;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lde/hitzler/verleihwerk/MainActivity;


# direct methods
.method constructor <init>(Lde/hitzler/verleihwerk/MainActivity;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010
        }
        names = {
            null
        }
    .end annotation

    .line 71
    iput-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$2;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V
    .locals 1

    .line 82
    iget-object p2, p0, Lde/hitzler/verleihwerk/MainActivity$2;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    const/4 v0, 0x1

    invoke-static {p2, v0}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$fputready(Lde/hitzler/verleihwerk/MainActivity;Z)V

    .line 83
    iget-object p2, p0, Lde/hitzler/verleihwerk/MainActivity$2;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-virtual {p1}, Landroid/webkit/WebView;->getRootWindowInsets()Landroid/view/WindowInsets;

    move-result-object p1

    invoke-static {p2, p1}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$mpushInsets(Lde/hitzler/verleihwerk/MainActivity;Landroid/view/WindowInsets;)V

    .line 84
    return-void
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 0

    .line 74
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p1

    .line 75
    const-string p2, "file:"

    invoke-virtual {p1, p2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p2

    if-eqz p2, :cond_0

    const/4 p1, 0x0

    return p1

    .line 76
    :cond_0
    iget-object p2, p0, Lde/hitzler/verleihwerk/MainActivity$2;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {p2, p1}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$mopenUrlNow(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V

    .line 77
    const/4 p1, 0x1

    return p1
.end method
