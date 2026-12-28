package ir.setnama.training;

import java.io.*;
import java.util.*;
import java.net.*;
import java.nio.file.*;
import java.security.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

// Only signed APK inventory entries may supply a path, size or digest.
final class ExerciseFiles {
 static final String CDN=BuildConfig.MEDIA_URL;
 static final class Entry {
  final String id,path,hash;
  final long size;
  final File file;
  Entry(File dir,String line){
   String[] p=line.split(" ");
   id=p[0];path=p[1];size=Long.parseLong(p[2]);hash=p[3];
   file=new File(dir,id+"-"+hash);
  }
  boolean present(){return file.length()==size;}
 }
 final Map<String,Entry> index=new LinkedHashMap<>();
 final Set<String> ready=Collections.synchronizedSet(new HashSet<>());
 final File dir;
 volatile boolean busy,stop;
 volatile String problem="";
 volatile int total;
 final AtomicInteger completed=new AtomicInteger();
 ExerciseFiles(File dir,InputStream in)throws IOException{
  this.dir=dir;
  dir.mkdirs();
  try(BufferedReader r=new BufferedReader(new InputStreamReader(in,"UTF-8"))){
   String s;
   while((s=r.readLine())!=null){
    Entry e=new Entry(dir,s);index.put(e.id,e);
    if(e.present())ready.add(e.id);
   }
  }
  File[] partial=dir.listFiles((d,n)->n.endsWith(".part"));
  if(partial!=null)for(File f:partial)f.delete();
 }
 synchronized String launch(String ids,boolean delete){
  if(!delete&&CDN.isEmpty())return "disabled";
  if(busy)return "busy";
  Set<Entry> wanted=new LinkedHashSet<>();
  long needed=0;
  for(String id:ids.split(",")){
   Entry e=index.get(id);
   if(e==null)return "invalid";
   if((delete||!ready.contains(id))&&wanted.add(e))needed+=e.size;
  }
  if(!delete&&needed>0&&dir.getUsableSpace()<needed+3000000)return "space";
  total=wanted.size();completed.set(0);problem="";stop=false;
  if(total==0)return "";
  busy=true;
  new Thread(()->{
   try{
    ExecutorService pool=Executors.newFixedThreadPool(3);
    AtomicInteger failed=new AtomicInteger();
    for(Entry e:wanted)pool.execute(()->{
     if(stop)return;
     try{
      if(delete){Files.deleteIfExists(e.file.toPath());ready.remove(e.id);}
      else{
       for(int n=0;;n++){
        try{fetch(e);break;}
        catch(IOException ex){if(n==1||stop)throw ex;Thread.sleep(450);}
       }
       ready.add(e.id);
      }
      failed.set(0);completed.incrementAndGet();
     }catch(Exception ex){
      if(!stop){problem=delete?"delete":ex instanceof SecurityException?"hash":"network";if(failed.incrementAndGet()>=4)stop=true;}
     }
    });
    pool.shutdown();
    while(!pool.awaitTermination(1,TimeUnit.MINUTES)){}
    if(stop&&problem.isEmpty())problem="paused";
   }catch(InterruptedException ex){Thread.currentThread().interrupt();problem="paused";}
   finally{busy=false;}
  },"kuronyx-files").start();
  return "";
 }
 void fetch(Entry e)throws Exception{
  HttpURLConnection c=(HttpURLConnection)new URL(CDN+e.path).openConnection();
  c.setConnectTimeout(12000);c.setReadTimeout(18000);
  c.setInstanceFollowRedirects(false);c.setUseCaches(false);
  c.setRequestProperty("Accept-Encoding","identity");
  try{
   if(c.getResponseCode()!=200)throw new IOException();
   try(InputStream in=c.getInputStream()){store(e,in);}
  }finally{c.disconnect();}
 }
 void store(Entry e,InputStream in)throws Exception{
  File tmp=new File(dir,e.id+".part");
  MessageDigest hash=MessageDigest.getInstance("SHA-256");
  try{
   long bytes=0;
   try(FileOutputStream out=new FileOutputStream(tmp)){
    byte[] buf=new byte[32768];int n;
    while((n=in.read(buf))!=-1){
     if(stop||(bytes+=n)>e.size)throw new IOException();
     hash.update(buf,0,n);out.write(buf,0,n);
    }
    out.getFD().sync();
   }
   if(bytes!=e.size)throw new EOFException();
   if(!new java.math.BigInteger(e.hash,16).equals(new java.math.BigInteger(1,hash.digest())))throw new SecurityException();
   Files.move(tmp.toPath(),e.file.toPath(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
   File[] old=dir.listFiles((d,name)->name.startsWith(e.id+"-")&&name.length()==e.file.getName().length()&&!name.equals(e.file.getName()));
   if(old!=null)for(File f:old)f.delete();
  }finally{tmp.delete();}
 }
}
