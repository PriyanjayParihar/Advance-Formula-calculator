import { Settings, Calculator, Flame, Fan, Droplets, TrendingUp, Sun, Box } from "lucide-react";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";

const categoryIcons = {
  "Heat Source": Flame,
  "Turbine": Fan,
  "Pump": Droplets,
  "Condenser": Box,
  "Efficiency": TrendingUp,
  "Absorber": Box,
  "Solar": Sun,
};

export function Sidebar({ formulas, selectedFormula, onSelectFormula, onOpenAdmin, onOpenAssumptions }) {
  // Group formulas by category
  const categorizedFormulas = formulas.reduce((acc, formula) => {
    if (!acc[formula.category]) {
      acc[formula.category] = [];
    }
    acc[formula.category].push(formula);
    return acc;
  }, {});

  return (
    <div className="w-80 border-r bg-card flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-6 h-6 text-primary" />
          <h2>Thermodynamic Calculator</h2>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onOpenAdmin}
            className="flex-1"
          >
            <Settings className="w-4 h-4 mr-2" />
            Admin
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onOpenAssumptions}
            className="flex-1"
          >
            Assumptions
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 overflow-hidden">
        <div className="p-4 pb-6 space-y-4">
          {Object.entries(categorizedFormulas).map(([category, formulas]) => {
            const Icon = categoryIcons[category] || Calculator;
            
            return (
              <div key={category}>
                <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{category}</span>
                </div>
                <div className="space-y-1 ml-6">
                  {formulas.map((formula) => (
                    <button
                      key={formula.id}
                      onClick={() => onSelectFormula(formula)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedFormula?.id === formula.id
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent"
                      }`}
                    >
                      <div>{formula.title}</div>
                      <div className="text-xs opacity-70 mt-0.5">
                        {formula.id}
                      </div>
                    </button>
                  ))}
                </div>
                <Separator className="mt-4" />
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-4 border-t text-xs text-muted-foreground">
        <div>Total Formulas: {formulas.length}</div>
        <div className="mt-1">Solar Energy-Based Binary Vapor Power Cycle (SSBVP)</div>
      </div>
    </div>
  );
}
