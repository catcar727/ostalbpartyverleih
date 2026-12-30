.class Lde/hitzler/verleihwerk/MainActivity$Bridge;
.super Ljava/lang/Object;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lde/hitzler/verleihwerk/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x2
    name = "Bridge"
.end annotation


# instance fields
.field final synthetic this$0:Lde/hitzler/verleihwerk/MainActivity;


# direct methods
.method public static synthetic $r8$lambda$ReVyGS6S9vxA7kg5kpFlVvZeaIk(Lde/hitzler/verleihwerk/MainActivity$Bridge;Landroid/content/Intent;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity$Bridge;->lambda$shareFile$0(Landroid/content/Intent;)V

    return-void
.end method

.method private constructor <init>(Lde/hitzler/verleihwerk/MainActivity;)V
    .locals 0
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x1010
        }
        names = {
            null
        }
    .end annotation

    .line 170
    iput-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method synthetic constructor <init>(Lde/hitzler/verleihwerk/MainActivity;Lde/hitzler/verleihwerk/MainActivity-IA;)V
    .locals 0

    invoke-direct {p0, p1}, Lde/hitzler/verleihwerk/MainActivity$Bridge;-><init>(Lde/hitzler/verleihwerk/MainActivity;)V

    return-void
.end method

.method private synthetic lambda$shareFile$0(Landroid/content/Intent;)V
    .locals 2

    .line 191
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    const-string v1, "Bestand teilen"

    invoke-static {p1, v1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {v0, p1}, Lde/hitzler/verleihwerk/MainActivity;->startActivity(Landroid/content/Intent;)V

    return-void
.end method


# virtual methods
.method public deviceInfo()Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 198
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "Android "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    sget-object v1, Landroid/os/Build$VERSION;->RELEASE:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, " (API "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ") \u00b7 "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    sget-object v1, Landroid/os/Build;->MANUFACTURER:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, " "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    sget-object v1, Landroid/os/Build;->MODEL:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public openUrl(Ljava/lang/String;)V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 231
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {v0, p1}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$mopenUrlNow(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V

    return-void
.end method

.method public share(Ljava/lang/String;Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 234
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.SEND"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 235
    const-string v1, "text/plain"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 236
    const-string v1, "android.intent.extra.SUBJECT"

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 237
    const-string v1, "android.intent.extra.TEXT"

    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 238
    iget-object p2, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {v0, p1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {p2, p1}, Lde/hitzler/verleihwerk/MainActivity;->startActivity(Landroid/content/Intent;)V

    .line 239
    return-void
.end method

.method public shareFile(Ljava/lang/String;Ljava/lang/String;)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 182
    :try_start_0
    new-instance v0, Ljava/io/File;

    iget-object v1, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-virtual {v1}, Lde/hitzler/verleihwerk/MainActivity;->getCacheDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "share"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 183
    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z

    .line 184
    const-string v1, "[^A-Za-z0-9._-]"

    const-string v2, "_"

    invoke-virtual {p1, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 185
    new-instance v1, Ljava/io/File;

    invoke-direct {v1, v0, p1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 186
    new-instance v0, Ljava/io/FileOutputStream;

    invoke-direct {v0, v1}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :try_start_1
    const-string v1, "UTF-8"

    invoke-virtual {p2, v1}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object p2

    invoke-virtual {v0, p2}, Ljava/io/OutputStream;->write([B)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :try_start_2
    invoke-virtual {v0}, Ljava/io/OutputStream;->close()V

    .line 187
    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v0, "content://de.hitzler.verleihwerk.share/"

    invoke-virtual {p2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p2

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p2

    .line 188
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.SEND"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "text/csv"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    const-string v1, "android.intent.extra.STREAM"

    .line 189
    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    move-result-object p2

    const-string v0, "android.intent.extra.SUBJECT"

    invoke-virtual {p2, v0, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    .line 190
    const/4 p2, 0x1

    invoke-virtual {p1, p2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object p1

    .line 191
    iget-object p2, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {p2}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$fgeth(Lde/hitzler/verleihwerk/MainActivity;)Landroid/os/Handler;

    move-result-object p2

    new-instance v0, Lde/hitzler/verleihwerk/MainActivity$Bridge$$ExternalSyntheticLambda0;

    invoke-direct {v0, p0, p1}, Lde/hitzler/verleihwerk/MainActivity$Bridge$$ExternalSyntheticLambda0;-><init>(Lde/hitzler/verleihwerk/MainActivity$Bridge;Landroid/content/Intent;)V

    invoke-virtual {p2, v0}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    .line 194
    goto :goto_1

    .line 186
    :catchall_0
    move-exception p1

    :try_start_3
    invoke-virtual {v0}, Ljava/io/OutputStream;->close()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_0

    :catchall_1
    move-exception p2

    :try_start_4
    invoke-virtual {p1, p2}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_0
    throw p1
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    .line 192
    :catch_0
    move-exception p1

    .line 193
    iget-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    const-string p2, "window.toast&&toast(\'Teilen fehlgeschlagen\')"

    invoke-static {p1, p2}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$mjs(Lde/hitzler/verleihwerk/MainActivity;Ljava/lang/String;)V

    .line 195
    :goto_1
    return-void
.end method

.method public version()Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 172
    :try_start_0
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-virtual {v0}, Lde/hitzler/verleihwerk/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    iget-object v1, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-virtual {v1}, Lde/hitzler/verleihwerk/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v0

    iget-object v0, v0, Landroid/content/pm/PackageInfo;->versionName:Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    move-exception v0

    const-string v0, "?"

    return-object v0
.end method

.method public versionCode()I
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .line 177
    const/4 v0, 0x0

    :try_start_0
    iget-object v1, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-virtual {v1}, Lde/hitzler/verleihwerk/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    iget-object v2, p0, Lde/hitzler/verleihwerk/MainActivity$Bridge;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-virtual {v2}, Lde/hitzler/verleihwerk/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2, v0}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v1

    iget v0, v1, Landroid/content/pm/PackageInfo;->versionCode:I
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return v0

    :catch_0
    move-exception v1

    return v0
.end method
