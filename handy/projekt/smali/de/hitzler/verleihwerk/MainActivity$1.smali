.class Lde/hitzler/verleihwerk/MainActivity$1;
.super Landroid/webkit/WebChromeClient;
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

    .line 59
    iput-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$1;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V

    return-void
.end method


# virtual methods
.method public onShowFileChooser(Landroid/webkit/WebView;Landroid/webkit/ValueCallback;Landroid/webkit/WebChromeClient$FileChooserParams;)Z
    .locals 2
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(",
            "Landroid/webkit/WebView;",
            "Landroid/webkit/ValueCallback<",
            "[",
            "Landroid/net/Uri;",
            ">;",
            "Landroid/webkit/WebChromeClient$FileChooserParams;",
            ")Z"
        }
    .end annotation

    .line 62
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$1;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {p1}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$fgetfileCb(Lde/hitzler/verleihwerk/MainActivity;)Landroid/webkit/ValueCallback;

    move-result-object p1

    const/4 v0, 0x0

    if-eqz p1, :cond_0

    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$1;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {p1}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$fgetfileCb(Lde/hitzler/verleihwerk/MainActivity;)Landroid/webkit/ValueCallback;

    move-result-object p1

    invoke-interface {p1, v0}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 63
    :cond_0
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$1;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {p1, p2}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$fputfileCb(Lde/hitzler/verleihwerk/MainActivity;Landroid/webkit/ValueCallback;)V

    .line 64
    new-instance p1, Landroid/content/Intent;

    const-string p2, "android.intent.action.GET_CONTENT"

    invoke-direct {p1, p2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string p2, "android.intent.category.OPENABLE"

    invoke-virtual {p1, p2}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    const-string p2, "image/*"

    invoke-virtual {p1, p2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    .line 65
    invoke-virtual {p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->getMode()I

    move-result p2

    const/4 p3, 0x1

    if-ne p2, p3, :cond_1

    const-string p2, "android.intent.extra.ALLOW_MULTIPLE"

    invoke-virtual {p1, p2, p3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 66
    :cond_1
    :try_start_0
    iget-object p2, p0, Lde/hitzler/verleihwerk/MainActivity$1;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    const-string v1, "Foto w\u00e4hlen"

    invoke-static {p1, v1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p1

    const/16 v1, 0x15

    invoke-virtual {p2, p1, v1}, Lde/hitzler/verleihwerk/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 67
    nop

    .line 68
    return p3

    .line 67
    :catch_0
    move-exception p1

    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$1;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {p1, v0}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$fputfileCb(Lde/hitzler/verleihwerk/MainActivity;Landroid/webkit/ValueCallback;)V

    const/4 p1, 0x0

    return p1
.end method
