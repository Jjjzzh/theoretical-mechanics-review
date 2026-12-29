package cn.mec2201a.review;

import android.content.res.AssetManager;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.Executor;

/** Print the exact one-page PDF instead of reflowing the phone layout. */
final class SheetPrinter extends PrintDocumentAdapter {
    static final String FILENAME = "理论力学-A4单面速记表.pdf";
    private final AssetManager assets;
    private final Executor io;

    SheetPrinter(AssetManager assets, Executor io) {
        this.assets = assets;
        this.io = io;
    }

    @Override public void onLayout(PrintAttributes oldAttributes, PrintAttributes attributes,
            CancellationSignal signal, LayoutResultCallback cb, Bundle hints) {
        if (signal.isCanceled()) { cb.onLayoutCancelled(); return; }
        PrintDocumentInfo info = new PrintDocumentInfo.Builder(FILENAME)
            .setPageCount(1).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build();
        cb.onLayoutFinished(info, !attributes.equals(oldAttributes));
    }

    @Override public void onWrite(PageRange[] ranges, ParcelFileDescriptor file,
            CancellationSignal signal, WriteResultCallback cb) {
        io.execute(() -> {
            try (InputStream src = assets.open("formula.pdf");
                    OutputStream dst = new ParcelFileDescriptor.AutoCloseOutputStream(file)) {
                byte[] bytes = new byte[16384];
                int count;
                while (!signal.isCanceled() && (count = src.read(bytes)) != -1) {
                    dst.write(bytes, 0, count);
                }
            } catch (IOException failure) {
                if (signal.isCanceled()) cb.onWriteCancelled();
                else cb.onWriteFailed("打印文件写入失败，请试用保存 PDF。");
                return;
            }
            if (signal.isCanceled()) cb.onWriteCancelled();
            else cb.onWriteFinished(new PageRange[]{new PageRange(0, 0)});
        });
    }
}

