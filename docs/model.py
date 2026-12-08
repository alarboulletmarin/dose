import math
LN2=math.log(2)
def A(mg,dt,ka,ke):
    if dt<=0: return 0.0
    if abs(ka-ke)<1e-9: return mg*ka*dt*math.exp(-ke*dt)
    return mg*ka/(ka-ke)*(math.exp(-ke*dt)-math.exp(-ka*dt))
def tmax(ka,ke): return math.log(ka/ke)/(ka-ke)
def level(t,intakes,ka,ke): return sum(A(m,t-a,ka,ke) for a,m in intakes)
for ka in (2.6,4,5):
  for hl in (3,5,7):
    ke=LN2/hl; tm=tmax(ka,ke)
    print(f"ka={ka} hl={hl}: tmax={tm*60:.1f} min, pic(100mg)={A(100,tm,ka,ke):.2f} mg, A(100,5h)={A(100,5,ka,ke):.2f}, A(100,10h)={A(100,10,ka,ke):.2f}")
print()
base=[(8,60),(10.5,120)]
for ka in (4,5):
  ke=LN2/5
  b=level(23,base,ka,ke); w=level(23,base+[(16,120)],ka,ke)
  print(f"ka={ka}: 14:20={level(14+20/60,base,ka,ke):.2f} coucher23={b:.2f} avec double 16h={w:.2f} delta={w-b:.2f}")
# pure exponential reference
ke=LN2/5
print("expo pure 23h:", 60*math.exp(-ke*15)+120*math.exp(-ke*12.5))
# vecteurs de test ka=4 hl=5
ka=4
print("\nVecteurs ka=4, hl=5, dose 100 mg à t=0:")
for t in (0,0.25,0.5,tmax(ka,ke),1,2,5,10,15,20,24,48):
  print(f"  t={t:6.3f} h -> {A(100,t,ka,ke):9.4f} mg")
# minuit : veille
y=[(-24+8.5,120),(-24+13,60),(-24+16.5,40)]
print("\nrésiduel veille à 00:00 / 06:00:", round(level(0,y,ka,ke),2), round(level(6,y,ka,ke),2))
# horizon : 10 demi-vies
print("fraction après 10 t½:", 2**-10)
