'use client'

import { Ruler } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default function SizeGuideModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" className="h-auto p-0 text-xs text-brand">
          <Ruler className="mr-1 h-3 w-3" />
          Size Guide
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Size Guide</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div>
            <h4 className="mb-2 text-sm font-semibold text-foreground">Bracelets</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Size</TableHead>
                  <TableHead>Wrist Circumference</TableHead>
                  <TableHead>Fit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow><TableCell>S</TableCell><TableCell>14-15 cm</TableCell><TableCell>Tight</TableCell></TableRow>
                <TableRow><TableCell>M</TableCell><TableCell>16-17 cm</TableCell><TableCell>Standard</TableCell></TableRow>
                <TableRow><TableCell>L</TableCell><TableCell>18-19 cm</TableCell><TableCell>Loose</TableCell></TableRow>
                <TableRow><TableCell>XL</TableCell><TableCell>20-21 cm</TableCell><TableCell>Extra Loose</TableCell></TableRow>
              </TableBody>
            </Table>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-foreground">Rings</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Size</TableHead>
                  <TableHead>Finger Circumference</TableHead>
                  <TableHead>Diameter</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow><TableCell>6</TableCell><TableCell>5.0 cm</TableCell><TableCell>1.6 cm</TableCell></TableRow>
                <TableRow><TableCell>7</TableCell><TableCell>5.4 cm</TableCell><TableCell>1.7 cm</TableCell></TableRow>
                <TableRow><TableCell>8</TableCell><TableCell>5.7 cm</TableCell><TableCell>1.8 cm</TableCell></TableRow>
                <TableRow><TableCell>9</TableCell><TableCell>6.0 cm</TableCell><TableCell>1.9 cm</TableCell></TableRow>
                <TableRow><TableCell>10</TableCell><TableCell>6.3 cm</TableCell><TableCell>2.0 cm</TableCell></TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="rounded-lg bg-brand-light/20 p-4">
            <h4 className="mb-1 text-sm font-semibold text-foreground">How to Measure</h4>
            <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
              <li>Use a flexible measuring tape or a piece of string.</li>
              <li>Wrap it around the widest part of your wrist or the base of your finger.</li>
              <li>Mark where the tape/string overlaps and measure against a ruler.</li>
              <li>If between sizes, choose the larger size for comfort.</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
