.class public Lde/hitzler/verleihwerk/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lde/hitzler/verleihwerk/MainActivity$Bridge;
    }
.end annotation


# static fields
.field private static final REQ_FILE:I = 0x15


# instance fields
.field private fileCb:Landroid/webkit/ValueCallback;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Landroid/webkit/ValueCallback<",
            "[",
            "Landroid/net/Uri;",
            ">;"
        }
    .end annotation
.end field

.field private final h:Landroid/os/Handler;

.field private ready:Z

.field private web:Landroid/webkit/WebView;


# direct methods
.method public static synthetic $r8$lambda$L5j830Wm45MkcLAvG4KfXyGxfxQ(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->lambda$js$1(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$TukzYjklSyu-5fE_Vi2stdqJ4Kk(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->lambda$handleBack$2(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$UdtAeq8as_A9R9WR-DGOu027n_Y(Lde/hitzler/verleihwerk/MainActivity;Landroid/view/View;Landroid/view/WindowInsets;)Landroid/view/WindowInsets;
    .locals 0

    invoke-direct {p0, p1, p2}, Lde/hitzler/verleihwerk/MainActivity;->lambda$onCreate$0(Landroid/view/View;Landroid/view/WindowInsets;)Landroid/view/WindowInsets;

    move-result-object p0

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetfileCb(Lde/hitzler/verleihwerk/MainActivity;)Landroid/webkit/ValueCallback;
    .locals 0

    iget-object p0, p0, Lde/hitzler/verleihwerk/MainActivity;->fileCb:Landroid/webkit/ValueCallback;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgeth(Lde/hitzler/verleihwerk/MainActivity;)Landroid/os/Handler;
    .locals 0

    iget-object p0, p0, Lde/hitzler/verleihwerk/MainActivity;->h:Landroid/os/Handler;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fputfileCb(Lde/hitzler/verleihwerk/MainActivity;Landroid/webkit/ValueCallback;)V
    .locals 0

    iput-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->fileCb:Landroid/webkit/ValueCallback;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputready(Lde/hitzler/verleihwerk/MainActivity;Z)V
    .locals 0

    iput-boolean p1, p0, Lde/hitzler/verleihwerk/MainActivity;->ready:Z

    return-void
.end method

.method static bridge synthetic -$$Nest$mhandleBack(Lde/hitzler/verleihwerk/MainActivity;)V
    .locals 0

    invoke-direct {p0}, Lde/hitzler/verleihwerk/MainActivity;->handleBack()V

    return-void
.end method

.method static bridge synthetic -$$Nest$mjs(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->js(Ljava/lang/String;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$mopenUrlNow(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->openUrlNow(Ljava/lang/String;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$mpushInsets(Lde/hitzler/verleihwerk/MainActivity;Landroid/view/WindowInsets;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->pushInsets(Landroid/view/WindowInsets;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$smq(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    invoke-static {p0}, Lde/hitzler/verleihwerk/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public constructor <init>()V
    .locals 2

    .line 39
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    .line 43
    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lde/hitzler/verleihwerk/MainActivity;->h:Landroid/os/Handler;

    .line 44
    const/4 v0, 0x0

    iput-boolean v0, p0, Lde/hitzler/verleihwerk/MainActivity;->ready:Z

    return-void
.end method

.method private handleBack()V
    .locals 3

    .line 128
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v1, Lde/hitzler/verleihwerk/MainActivity$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0}, Lde/hitzler/verleihwerk/MainActivity$$ExternalSyntheticLambda0;-><init>(Lde/hitzler/verleihwerk/MainActivity;)V

    const-string v2, "window.onBack?onBack():false"

    invoke-virtual {v0, v2, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    .line 131
    return-void
.end method

.method private js(Ljava/lang/String;)V
    .locals 2

    .line 120
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity;->h:Landroid/os/Handler;

    new-instance v1, Lde/hitzler/verleihwerk/MainActivity$$ExternalSyntheticLambda1;

    invoke-direct {v1, p0, p1}, Lde/hitzler/verleihwerk/MainActivity$$ExternalSyntheticLambda1;-><init>(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    .line 121
    return-void
.end method

.method private synthetic lambda$handleBack$2(Ljava/lang/String;)V
    .locals 1

    .line 129
    const-string v0, "true"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_0

    invoke-virtual {p0}, Lde/hitzler/verleihwerk/MainActivity;->finish()V

    .line 130
    :cond_0
    return-void
.end method

.method private synthetic lambda$js$1(Ljava/lang/String;)V
    .locals 2

    .line 120
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    const/4 v1, 0x0

    invoke-virtual {v0, p1, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_0
    return-void
.end method

.method private synthetic lambda$onCreate$0(Landroid/view/View;Landroid/view/WindowInsets;)Landroid/view/WindowInsets;
    .locals 0

    .line 88
    invoke-direct {p0, p2}, Lde/hitzler/verleihwerk/MainActivity;->pushInsets(Landroid/view/WindowInsets;)V

    .line 89
    return-object p2
.end method

.method private openUrlNow(Ljava/lang/String;)V
    .locals 2

    .line 164
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-direct {v0, v1, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const/high16 p1, 0x10000000

    invoke-virtual {v0, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    .line 166
    goto :goto_0

    .line 165
    :catch_0
    move-exception p1

    .line 167
    :goto_0
    return-void
.end method

.method private pushInsets(Landroid/view/WindowInsets;)V
    .locals 4

    .line 103
    if-eqz p1, :cond_2

    iget-boolean v0, p0, Lde/hitzler/verleihwerk/MainActivity;->ready:Z

    if-nez v0, :cond_0

    goto :goto_1

    .line 104
    :cond_0
    invoke-virtual {p0}, Lde/hitzler/verleihwerk/MainActivity;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v0

    iget v0, v0, Landroid/util/DisplayMetrics;->density:F

    .line 106
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1e

    if-lt v1, v2, :cond_1

    .line 107
    invoke-static {}, Landroid/view/WindowInsets$Type;->systemBars()I

    move-result v1

    invoke-static {}, Landroid/view/WindowInsets$Type;->displayCutout()I

    move-result v2

    or-int/2addr v1, v2

    invoke-virtual {p1, v1}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object v1

    .line 108
    invoke-static {}, Landroid/view/WindowInsets$Type;->ime()I

    move-result v2

    invoke-virtual {p1, v2}, Landroid/view/WindowInsets;->getInsets(I)Landroid/graphics/Insets;

    move-result-object p1

    .line 109
    iget v2, v1, Landroid/graphics/Insets;->top:I

    .line 110
    iget v1, v1, Landroid/graphics/Insets;->bottom:I

    iget p1, p1, Landroid/graphics/Insets;->bottom:I

    invoke-static {v1, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    .line 111
    goto :goto_0

    .line 112
    :cond_1
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetTop()I

    move-result v2

    .line 113
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetBottom()I

    move-result p1

    .line 115
    :goto_0
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "document.documentElement.style.setProperty(\'--sat\',\'"

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    int-to-float v2, v2

    div-float/2addr v2, v0

    invoke-static {v2}, Ljava/lang/Math;->round(F)I

    move-result v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, "px\');document.documentElement.style.setProperty(\'--sab\',\'"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    int-to-float p1, p1

    div-float/2addr p1, v0

    .line 116
    invoke-static {p1}, Ljava/lang/Math;->round(F)I

    move-result p1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object p1

    const-string v0, "px\')"

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 115
    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->js(Ljava/lang/String;)V

    .line 117
    return-void

    .line 103
    :cond_2
    :goto_1
    return-void
.end method

.method private static q(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .line 124
    if-nez p0, :cond_0

    const-string p0, ""

    :cond_0
    invoke-static {p0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method


# virtual methods
.method protected onActivityResult(IILandroid/content/Intent;)V
    .locals 3

    .line 147
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    .line 148
    const/16 v0, 0x15

    if-ne p1, v0, :cond_3

    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->fileCb:Landroid/webkit/ValueCallback;

    if-eqz p1, :cond_3

    .line 149
    nop

    .line 150
    const/4 p1, -0x1

    const/4 v0, 0x0

    if-ne p2, p1, :cond_2

    if-eqz p3, :cond_2

    .line 151
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object p1

    const/4 p2, 0x0

    if-eqz p1, :cond_1

    .line 152
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object p1

    invoke-virtual {p1}, Landroid/content/ClipData;->getItemCount()I

    move-result p1

    .line 153
    new-array v1, p1, [Landroid/net/Uri;

    .line 154
    nop

    :goto_0
    if-ge p2, p1, :cond_0

    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v2

    invoke-virtual {v2, p2}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/ClipData$Item;->getUri()Landroid/net/Uri;

    move-result-object v2

    aput-object v2, v1, p2

    add-int/lit8 p2, p2, 0x1

    goto :goto_0

    .line 155
    :cond_0
    goto :goto_1

    :cond_1
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    if-eqz p1, :cond_2

    const/4 p1, 0x1

    new-array v1, p1, [Landroid/net/Uri;

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    aput-object p1, v1, p2

    goto :goto_1

    .line 157
    :cond_2
    move-object v1, v0

    :goto_1
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->fileCb:Landroid/webkit/ValueCallback;

    invoke-interface {p1, v1}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 158
    iput-object v0, p0, Lde/hitzler/verleihwerk/MainActivity;->fileCb:Landroid/webkit/ValueCallback;

    .line 160
    :cond_3
    return-void
.end method

.method public onBackPressed()V
    .locals 0

    .line 136
    invoke-direct {p0}, Lde/hitzler/verleihwerk/MainActivity;->handleBack()V

    .line 137
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 2

    .line 49
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 50
    invoke-virtual {p0}, Lde/hitzler/verleihwerk/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    const/high16 v0, -0x1000000

    invoke-virtual {p1, v0}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 51
    invoke-virtual {p0}, Lde/hitzler/verleihwerk/MainActivity;->getWindow()Landroid/view/Window;

    move-result-object p1

    invoke-virtual {p1, v0}, Landroid/view/Window;->setNavigationBarColor(I)V

    .line 52
    new-instance p1, Landroid/webkit/WebView;

    invoke-direct {p1, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    iput-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    .line 53
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    .line 54
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object p1

    .line 55
    const/4 v0, 0x1

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 56
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 57
    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 58
    const/16 v0, 0x64

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setTextZoom(I)V

    .line 59
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v0, Lde/hitzler/verleihwerk/MainActivity$1;

    invoke-direct {v0, p0}, Lde/hitzler/verleihwerk/MainActivity$1;-><init>(Lde/hitzler/verleihwerk/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    .line 71
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v0, Lde/hitzler/verleihwerk/MainActivity$2;

    invoke-direct {v0, p0}, Lde/hitzler/verleihwerk/MainActivity$2;-><init>(Lde/hitzler/verleihwerk/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 86
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v0, Lde/hitzler/verleihwerk/MainActivity$Bridge;

    const/4 v1, 0x0

    invoke-direct {v0, p0, v1}, Lde/hitzler/verleihwerk/MainActivity$Bridge;-><init>(Lde/hitzler/verleihwerk/MainActivity;Lde/hitzler/verleihwerk/MainActivity-IA;)V

    const-string v1, "N"

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 87
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    new-instance v0, Lde/hitzler/verleihwerk/MainActivity$$ExternalSyntheticLambda2;

    invoke-direct {v0, p0}, Lde/hitzler/verleihwerk/MainActivity$$ExternalSyntheticLambda2;-><init>(Lde/hitzler/verleihwerk/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setOnApplyWindowInsetsListener(Landroid/view/View$OnApplyWindowInsetsListener;)V

    .line 91
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {p0, p1}, Lde/hitzler/verleihwerk/MainActivity;->setContentView(Landroid/view/View;)V

    .line 92
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity;->web:Landroid/webkit/WebView;

    const-string v0, "file:///android_asset/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    .line 94
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v0, 0x21

    if-lt p1, v0, :cond_0

    .line 95
    invoke-virtual {p0}, Lde/hitzler/verleihwerk/MainActivity;->getOnBackInvokedDispatcher()Landroid/window/OnBackInvokedDispatcher;

    move-result-object p1

    new-instance v0, Lde/hitzler/verleihwerk/MainActivity$3;

    invoke-direct {v0, p0}, Lde/hitzler/verleihwerk/MainActivity$3;-><init>(Lde/hitzler/verleihwerk/MainActivity;)V

    const/4 v1, 0x0

    invoke-interface {p1, v1, v0}, Landroid/window/OnBackInvokedDispatcher;->registerOnBackInvokedCallback(ILandroid/window/OnBackInvokedCallback;)V

    .line 100
    :cond_0
    return-void
.end method

.method protected onResume()V
    .locals 1

    .line 141
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    .line 142
    iget-boolean v0, p0, Lde/hitzler/verleihwerk/MainActivity;->ready:Z

    if-eqz v0, :cond_0

    const-string v0, "window.onResume&&onResume()"

    invoke-direct {p0, v0}, Lde/hitzler/verleihwerk/MainActivity;->js(Ljava/lang/String;)V

    .line 143
    :cond_0
    return-void
.end method
