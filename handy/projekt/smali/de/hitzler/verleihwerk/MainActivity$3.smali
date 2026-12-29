.class Lde/hitzler/verleihwerk/MainActivity$3;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/window/OnBackInvokedCallback;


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

    .line 96
    iput-object p1, p0, Lde/hitzler/verleihwerk/MainActivity$3;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onBackInvoked()V
    .locals 1

    .line 97
    iget-object v0, p0, Lde/hitzler/verleihwerk/MainActivity$3;->this$0:Lde/hitzler/verleihwerk/MainActivity;

    invoke-static {v0}, Lde/hitzler/verleihwerk/MainActivity;->-$$Nest$mhandleBack(Lde/hitzler/verleihwerk/MainActivity;)V

    return-void
.end method
