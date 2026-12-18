import com.android.tools.smali.dexlib2.Opcode;
import com.android.tools.smali.dexlib2.Opcodes;
import com.android.tools.smali.dexlib2.dexbacked.DexBackedDexFile;
import com.android.tools.smali.dexlib2.iface.*;
import com.android.tools.smali.dexlib2.iface.instruction.*;
import com.android.tools.smali.dexlib2.immutable.*;
import com.android.tools.smali.dexlib2.immutable.instruction.*;
import com.android.tools.smali.dexlib2.writer.io.FileDataStore;
import com.android.tools.smali.dexlib2.writer.pool.DexPool;
import java.io.*; import java.util.*;
// 1.0.8 : Sys.launchIn — flags NEW_TASK|MULTIPLE_TASK|CLEAR_TASK (0x18008000)
// au lieu de NEW_TASK seul : l'ancienne tache plein ecran est fermee avant
// relancement avec bounds + mode libre (5), au lieu d'etre ramenee telle quelle.
public class PatchDex108 {
 static int patched=0;
 public static void main(String[] a) throws Exception {
  DexBackedDexFile dex=DexBackedDexFile.fromInputStream(Opcodes.getDefault(),new BufferedInputStream(new FileInputStream(a[0])));
  List<ClassDef> out=new ArrayList<>();
  for(ClassDef c:dex.getClasses()) out.add(patch(c));
  DexPool pool=new DexPool(Opcodes.getDefault());
  for(ClassDef c:out) pool.internClass(c);
  pool.writeTo(new FileDataStore(new File(a[1])));
  System.out.println("methodes_patchées="+patched);
  if(patched!=1) throw new IllegalStateException("1 attendue "+patched);
 }
 static boolean direct(Method m){int f=m.getAccessFlags();return (f&0x8)!=0||(f&0x2)!=0||m.getName().startsWith("<");}
 static ClassDef patch(ClassDef c){
  if(!c.getType().equals("Lfr/gtline/accueil2008/Sys;")) return c;
  List<Method> d=new ArrayList<>(),v=new ArrayList<>();
  for(Method m:c.getMethods()){
   Method mm=m;
   if(m.getName().equals("launchIn")&&m.getParameters().size()==6){mm=fix(m);patched++;}
   (direct(m)?d:v).add(mm);
  }
  return new ImmutableClassDef(c.getType(),c.getAccessFlags(),c.getSuperclass(),c.getInterfaces(),c.getSourceFile(),c.getAnnotations(),c.getStaticFields(),c.getInstanceFields(),d,v);
 }
 static Method fix(Method m){
  List<Instruction> ins=new ArrayList<>();
  for(Instruction i:m.getImplementation().getInstructions()){
   if(i.getOpcode()==Opcode.CONST_HIGH16 && i instanceof NarrowLiteralInstruction && ((NarrowLiteralInstruction)i).getNarrowLiteral()==268435456)
     ins.add(new ImmutableInstruction31i(Opcode.CONST,((OneRegisterInstruction)i).getRegisterA(),0x18008000));
   else ins.add(i);
  }
  ImmutableMethodImplementation impl=new ImmutableMethodImplementation(m.getImplementation().getRegisterCount(),ins,m.getImplementation().getTryBlocks(),m.getImplementation().getDebugItems());
  return new ImmutableMethod(m.getDefiningClass(),m.getName(),m.getParameters(),m.getReturnType(),m.getAccessFlags(),m.getAnnotations(),m.getHiddenApiRestrictions(),impl);
 }
}
