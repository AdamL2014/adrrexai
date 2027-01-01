import java.io.*;import java.net.*;import java.nio.file.*;import java.util.*;import java.util.zip.*;
import jdk.internal.org.objectweb.asm.*;
public class Stub{static int n=0;static TreeMap<String,byte[]> out=new TreeMap<>();
 static byte[] strip(byte[] b){ClassReader r=new ClassReader(b);if((r.getAccess()&(Opcodes.ACC_PUBLIC|Opcodes.ACC_PROTECTED))==0&&!r.getClassName().contains("$"))if(!r.getClassName().matches("java/lang/(AbstractStringBuilder)|java/util/.*|org/bukkit/.*"))return null;ClassWriter w=new ClassWriter(0);
  r.accept(new ClassVisitor(Opcodes.ASM8,w){
   public void visit(int v,int a,String nm,String s,String su,String[] i){super.visit(Math.min(v,65),a,nm,s,su,i);}
   public void visitSource(String a,String b){}
   public ModuleVisitor visitModule(String a,int b,String c){return null;}
   public void visitPermittedSubclass(String s){}
   public RecordComponentVisitor visitRecordComponent(String a,String b,String c){return null;}
   public AnnotationVisitor visitTypeAnnotation(int a,TypePath b,String c,boolean d){return null;}
   public AnnotationVisitor visitAnnotation(String d,boolean v){return d.equals("Ljava/lang/Deprecated;")||d.equals("Ljava/lang/FunctionalInterface;")||d.startsWith("Ljava/lang/annotation/")?super.visitAnnotation(d,v):null;}
   public FieldVisitor visitField(int a,String nm,String d,String s,Object v){if((a&5)==0||(a&Opcodes.ACC_SYNTHETIC)!=0)return null;FieldVisitor f=super.visitField(a,nm,d,s,v);return new FieldVisitor(Opcodes.ASM8,f){public AnnotationVisitor visitAnnotation(String q,boolean z){return q.equals("Ljava/lang/Deprecated;")?super.visitAnnotation(q,z):null;}public AnnotationVisitor visitTypeAnnotation(int x,TypePath y,String q,boolean z){return null;}};}
   public MethodVisitor visitMethod(int a,String nm,String d,String s,String[] e){if((a&Opcodes.ACC_SYNTHETIC)!=0||nm.equals("<clinit>"))return null;if((a&5)==0&&!nm.equals("<init>"))return null;MethodVisitor m=super.visitMethod(a,nm,d,s,e);return new MethodVisitor(Opcodes.ASM8,null){public AnnotationVisitor visitAnnotationDefault(){return m.visitAnnotationDefault();}public AnnotationVisitor visitAnnotation(String q,boolean z){return q.equals("Ljava/lang/Deprecated;")?m.visitAnnotation(q,z):null;}public void visitEnd(){m.visitEnd();}};}
  },ClassReader.SKIP_CODE|ClassReader.SKIP_DEBUG|ClassReader.SKIP_FRAMES);return w.toByteArray();}
 static void add(String nm,byte[] b){if(!nm.endsWith(".class")||nm.startsWith("META-INF")||nm.contains("module-info")||nm.contains("package-info"))return;try{byte[] s=strip(b);if(s!=null)out.put(nm,s);}catch(Exception e){System.out.println("! "+nm+" "+e);}}
 static void pis(Map<String,byte[]> m,String f)throws Exception{var raw=new ByteArrayOutputStream();var d=new DataOutputStream(raw);for(var e:m.entrySet()){d.writeUTF(e.getKey());d.writeInt(e.getValue().length);d.write(e.getValue());}try(var g=new GZIPOutputStream(new FileOutputStream(f)){{def.setLevel(9);}}){g.write(raw.toByteArray());}System.out.println(f+" "+m.size()+" "+raw.size()+" -> "+new File(f).length());}
 public static void main(String[] a)throws Exception{FileSystem fs=FileSystems.getFileSystem(URI.create("jrt:/"));
  for(String m:new String[]{"java.base","java.logging","java.sql","java.net.http"}){Path r=fs.getPath("modules",m);try(var s=Files.walk(r.resolve("java"))){for(Path p:(Iterable<Path>)s::iterator)if(p.toString().endsWith(".class"))add(r.relativize(p).toString(),Files.readAllBytes(p));}}
  int j=out.size();for(String f:a){if(f.endsWith(".bin"))continue;try(ZipFile z=new ZipFile(f)){for(var e:Collections.list(z.entries()))if(!e.isDirectory())add(e.getName(),z.getInputStream(e).readAllBytes());}}
  System.out.println("java "+j+" celkem "+out.size());
  TreeMap<String,byte[]> J=new TreeMap<>(),L=new TreeMap<>();TreeSet<String> pk=new TreeSet<>();for(var e:out.entrySet()){boolean jv=e.getKey().startsWith("java/");(jv?J:L).put(e.getKey(),e.getValue());if(jv)pk.add(e.getKey().substring(0,e.getKey().lastIndexOf('/')));}
  ClassWriter mw=new ClassWriter(0);mw.visit(65,Opcodes.ACC_MODULE,"module-info",null,null,null);ModuleVisitor mv=mw.visitModule("java.base",0,null);for(String p:pk)mv.visitExport(p,0);mv.visitEnd();mw.visitEnd();J.put("module-info.class",mw.toByteArray());pis(J,"java21.bin");pis(L,"paper.bin");
  try(var w=new PrintWriter("api.txt")){for(String k:out.keySet())w.println(k);}}}
